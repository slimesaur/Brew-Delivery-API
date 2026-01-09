import { UniqueEntityID } from '@/core/entities/unique-entity-id';
import {
  EntityIdentifiersRepository,
  IntegrationRepository,
  UsersRepository,
} from '@/domain/application/repositories';
import { EntityIdentifier, User, Order } from '@/domain/enterprise/entities';
import { Email } from '@/domain/enterprise/entities/value-objects/email';
import { Phone } from '@/domain/enterprise/entities/value-objects/phone';
import { Injectable, Logger } from '@nestjs/common';
import axios from 'axios';
import { cpf, cnpj } from 'cpf-cnpj-validator';

import { BlingService } from '../auth/bling.service';
import { Routes } from '../dtos';
import { Contato } from '../dtos/contato';
import { BlingAuthenticationError } from '../errors';
import { BlingCredentials } from './bling-auth-integration.service';

interface CustomerData {
  name: string;
  email?: string;
  phone?: string;
  document?: string;
  address?: {
    street: string;
    number: string;
    neighborhood: string;
    city: string;
    state: string;
    postalCode: string;
    complement?: string;
  };
}

@Injectable()
export class BlingUserService {
  private readonly logger = new Logger(BlingUserService.name);

  constructor(
    private usersRepository: UsersRepository,
    private entityIdentifiersRepository: EntityIdentifiersRepository,
    private integrationRepository: IntegrationRepository,
    private blingService: BlingService,
  ) {}

  async getOrCreateBlingCustomer(
    order: Order,
    source: string,
    integrationId?: string,
  ): Promise<number> {
    try {
      const type = `${EntityIdentifier.TYPES.BLING_CUSTOMER_ID}:${source}`;
      const clientId = order.get('clientId');

      if (!clientId) {
        return await this.createAnonymousBlingContact(order, integrationId);
      }

      // Try to find existing Bling customer ID for this user
      const blingIdentifiers =
        await this.entityIdentifiersRepository.findByUserId({
          userId: clientId,
          companyId: order.get('companyId'),
        });

      const blingIdentifier = blingIdentifiers.find(
        (identifier) => identifier.type === type,
      );

      if (blingIdentifier) {
        return parseInt(blingIdentifier.value);
      }

      const user = await this.usersRepository.findById(clientId.toString());

      if (!user) {
        return await this.createAnonymousBlingContact(order, integrationId);
      }

      // Create Bling contact for the user
      const customerData: CustomerData = {
        name: user.get('name'),
        email: user.get('email'),
        phone: user.get('phone'),
        document: user.get('document'),
        address: {
          street: order.get('deliveryAddress'),
          number: order.get('deliveryNumber'),
          neighborhood: order.get('deliveryNeighborhood'),
          city: order.get('deliveryCity'),
          state: order.get('deliveryState'),
          postalCode: order.get('deliveryPostalCode'),
          complement: order.get('deliveryComplement') || undefined,
        },
      };

      const blingCustomerId = await this.createBlingContact(
        customerData,
        integrationId,
      );

      // Store the mapping
      await this.createEntityIdentifier(
        user,
        blingCustomerId,
        order.get('companyId'),
        source,
      );

      return blingCustomerId;
    } catch (error) {
      this.logger.error(
        `Error getting/creating Bling customer for order ${order.get('displayId')}: ${error}`,
      );

      const fallbackCustomerId =
        await this.getFallbackCustomerId(integrationId);

      if (fallbackCustomerId) {
        this.logger.warn(
          `Using fallback customerId ${fallbackCustomerId} for order ${order.get('displayId')}`,
        );
        return fallbackCustomerId;
      }

      throw error;
    }
  }

  private async getFallbackCustomerId(
    integrationId?: string,
  ): Promise<number | null> {
    if (!integrationId) return null;

    const integration =
      await this.integrationRepository.findById(integrationId);

    if (!integration) return null;

    const credentials = integration.credentials<BlingCredentials>();
    return credentials?.customerId || null;
  }

  private async createAnonymousBlingContact(
    order: Order,
    integrationId?: string,
  ): Promise<number> {
    const customerData: CustomerData = {
      name: order.get('recipientName') || 'Cliente',
      phone: order.get('recipientPhone'),
      document: order.get('recipientDocument'),
      address: {
        street: order.get('deliveryAddress'),
        number: order.get('deliveryNumber'),
        neighborhood: order.get('deliveryNeighborhood'),
        city: order.get('deliveryCity'),
        state: order.get('deliveryState'),
        postalCode: order.get('deliveryPostalCode'),
        complement: order.get('deliveryComplement') || undefined,
      },
    };

    return await this.createBlingContact(customerData, integrationId);
  }

  private formatPhoneToBling(phone: string | undefined): string | undefined {
    if (!phone) return undefined;

    const cleanPhone = phone.replace(/\D/g, '');

    if (cleanPhone.startsWith('55') && cleanPhone.length >= 12) {
      const phoneWithoutCountry = cleanPhone.substring(2);

      if (phoneWithoutCountry.length === 11) {
        return `(${phoneWithoutCountry.substring(0, 2)}) ${phoneWithoutCountry.substring(2, 7)}-${phoneWithoutCountry.substring(7)}`;
      } else if (phoneWithoutCountry.length === 10) {
        return `(${phoneWithoutCountry.substring(0, 2)}) ${phoneWithoutCountry.substring(2, 6)}-${phoneWithoutCountry.substring(6)}`;
      }
    } else if (cleanPhone.length === 11) {
      return `(${cleanPhone.substring(0, 2)}) ${cleanPhone.substring(2, 7)}-${cleanPhone.substring(7)}`;
    } else if (cleanPhone.length === 10) {
      return `(${cleanPhone.substring(0, 2)}) ${cleanPhone.substring(2, 6)}-${cleanPhone.substring(6)}`;
    }
    return phone;
  }

  private async searchBlingContactByDocument(
    document: string,
    token: string,
  ): Promise<number | null> {
    try {
      const cleanDocument = document.replace(/\D/g, '');

      this.logger.log(
        `Searching for existing Bling contact with document: ${cleanDocument}`,
      );

      const response = await this.blingService.api.get(Routes.CONTACTS, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
        params: {
          numeroDocumento: cleanDocument,
        },
      });

      if (response.data?.data && response.data.data.length > 0) {
        const existingContact = response.data.data[0];
        this.logger.log(
          `Found existing Bling contact with ID: ${existingContact.id} for document: ${cleanDocument}`,
        );
        return existingContact.id;
      }

      return null;
    } catch (error) {
      this.logger.warn(
        `Error searching for Bling contact by document ${document}:`,
        error,
      );
      return null;
    }
  }

  private async createBlingContact(
    customerData: CustomerData,
    integrationId?: string,
  ): Promise<number> {
    try {
      if (!integrationId) {
        throw new BlingAuthenticationError('integrationId is required');
      }

      const token = await this.blingService.getToken(integrationId);

      if (!token.token) {
        throw new BlingAuthenticationError(integrationId);
      }

      if (customerData.document) {
        const existingContactId = await this.searchBlingContactByDocument(
          customerData.document,
          token.token,
        );

        if (existingContactId) {
          return existingContactId;
        }
      }

      const contact: Contato = {
        nome: customerData.name,
        situacao: 'A',
      };

      if (customerData.email && Email.validate(customerData.email)) {
        contact.email = customerData.email;
      }

      if (customerData.phone) {
        if (Phone.validate(customerData.phone)) {
          contact.telefone = this.formatPhoneToBling(customerData.phone);
        } else {
          const formattedPhone = this.formatPhoneToBling(customerData.phone);
          if (formattedPhone) {
            contact.telefone = formattedPhone;
          }
        }
      }

      if (customerData.document) {
        const cleanDocument = customerData.document.replace(/\D/g, '');

        if (cpf.isValid(cleanDocument)) {
          contact.numeroDocumento = cleanDocument;
          contact.tipo = 'F';
        } else if (cnpj.isValid(cleanDocument)) {
          contact.numeroDocumento = cleanDocument;
          contact.tipo = 'J';
        }
      }

      if (customerData.address) {
        contact.endereco = {
          geral: {
            endereco: customerData.address.street,
            numero: customerData.address.number,
            complemento: customerData.address.complement,
            bairro: customerData.address.neighborhood,
            municipio: customerData.address.city,
            uf: customerData.address.state,
            cep: customerData.address.postalCode?.replace(/\D/g, ''),
          },
        };
      }

      this.logger.log(
        `Creating Bling contact for customer: ${customerData.name}`,
      );

      const response = await this.blingService.api.post(
        Routes.CONTACTS,
        contact,
        {
          headers: {
            Authorization: `Bearer ${token.token}`,
            'Content-Type': 'application/json',
          },
        },
      );

      const blingCustomerId = response.data.data.id;

      this.logger.log(
        `Created Bling contact with ID: ${blingCustomerId} for customer: ${customerData.name}`,
      );

      return blingCustomerId;
    } catch (error) {
      this.logger.error(
        `Error creating Bling contact for customer ${customerData.name}:`,
        error,
      );

      if (axios.isAxiosError(error)) {
        const status = error.status || 500;
        this.logger.error(
          `Bling contact creation error - Status ${status}: ${JSON.stringify(error.response?.data || {})}`,
        );
      }

      throw error;
    }
  }

  private async createEntityIdentifier(
    user: User,
    blingCustomerId: number,
    companyId: UniqueEntityID,
    source: string,
  ): Promise<void> {
    try {
      const blingEntityIdentifier = EntityIdentifier.create({
        value: blingCustomerId.toString(),
        type: `${EntityIdentifier.TYPES.BLING_CUSTOMER_ID}:${source}`,
        userId: user.id,
        companyId,
      });

      await this.entityIdentifiersRepository.create(blingEntityIdentifier);

      this.logger.log(
        `Created Bling identifier mapping: User ${user.id} -> Bling Customer ${blingCustomerId}`,
      );
    } catch (error) {
      this.logger.warn(
        `Failed to create Bling identifier for user ${user.id}:`,
        error,
      );
    }
  }
}
