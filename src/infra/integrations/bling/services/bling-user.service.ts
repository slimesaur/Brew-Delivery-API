import { UniqueEntityID } from '@/core/entities/unique-entity-id';
import {
  UserIdentifiersRepository,
  UsersRepository,
} from '@/domain/application/repositories';
import { UserIdentifier, User, Order } from '@/domain/enterprise/entities';
import { Injectable, Logger } from '@nestjs/common';
import axios from 'axios';
import { cpf } from 'cpf-cnpj-validator';

import { BlingService } from '../auth/bling.service';
import { Routes } from '../dtos';
import { Contato } from '../dtos/contato';
import { BlingAuthenticationError } from '../errors';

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
    private userIdentifiersRepository: UserIdentifiersRepository,
    private blingService: BlingService,
  ) {}

  async getOrCreateBlingCustomer(
    order: Order,
    source: string,
  ): Promise<number> {
    try {
      const type = `${UserIdentifier.TYPES.BLING_CUSTOMER_ID}:${source}`;
      const clientId = order.get('clientId');

      if (!clientId) {
        return await this.createAnonymousBlingContact(order);
      }

      // Try to find existing Bling customer ID for this user
      const blingIdentifiers =
        await this.userIdentifiersRepository.findByUserId({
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
        return await this.createAnonymousBlingContact(order);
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
        order.get('companyId').toString(),
      );

      // Store the mapping
      await this.createUserIdentifier(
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
      throw error;
    }
  }

  private async createAnonymousBlingContact(order: Order): Promise<number> {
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

    return await this.createBlingContact(
      customerData,
      order.get('companyId').toString(),
    );
  }

  private async createBlingContact(
    customerData: CustomerData,
    companyId: string,
  ): Promise<number> {
    try {
      const token = await this.blingService.getOrdersToken(companyId);

      if (!token.token) {
        throw new BlingAuthenticationError('orders');
      }

      const contact: Contato = {
        nome: customerData.name,
        situacao: 'A',
        email: customerData.email,
        telefone: customerData.phone,
      };

      if (customerData.document && cpf.isValid(customerData.document)) {
        contact.numeroDocumento = customerData.document;
        contact.tipo = 'F'; // Pessoa física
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

  private async createUserIdentifier(
    user: User,
    blingCustomerId: number,
    companyId: UniqueEntityID,
    source: string,
  ): Promise<void> {
    try {
      const blingUserIdentifier = UserIdentifier.create({
        value: blingCustomerId.toString(),
        type: `${UserIdentifier.TYPES.BLING_CUSTOMER_ID}:${source}`,
        userId: user.id,
        companyId,
      });

      await this.userIdentifiersRepository.create(blingUserIdentifier);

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
