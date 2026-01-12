import { HashGenerator } from '@/domain/application/cryptography/hash-generator';
import {
  EntityIdentifiersRepository,
  UsersRepository,
} from '@/domain/application/repositories';
import { EntityIdentifier, User } from '@/domain/enterprise/entities';
import { UserMergedEvent } from '@/domain/enterprise/events';
import { Injectable, Logger } from '@nestjs/common';
import { randomBytes } from 'crypto';

interface CustomerData {
  id: string;
  name: string;
  email?: string;
  phone?: string;
  document?: string;
}

@Injectable()
export class OpenDeliveryUserService {
  private readonly logger = new Logger(OpenDeliveryUserService.name);

  constructor(
    private usersRepository: UsersRepository,
    private entityIdentifiersRepository: EntityIdentifiersRepository,
    private hashGenerator: HashGenerator,
  ) {}

  async getUser(customerData: CustomerData): Promise<User | null> {
    try {
      let user: User | null = null;
      let openDeliveryIdentifier: EntityIdentifier | null = null;
      let cpfIdentifier: EntityIdentifier | null = null;

      // Try to find by OpenDelivery customer ID
      openDeliveryIdentifier =
        await this.entityIdentifiersRepository.findByIdentifier({
          value: customerData.id,
          type: EntityIdentifier.TYPES.OPENDELIVERY_CUSTOMER_ID,
        });

      if (openDeliveryIdentifier && openDeliveryIdentifier.userId) {
        user = await this.usersRepository.findById(
          openDeliveryIdentifier.userId.toString(),
        );
      }

      // Try to find by CPF if document provided
      if (!user && customerData.document) {
        cpfIdentifier = await this.entityIdentifiersRepository.findByIdentifier(
          {
            value: customerData.document,
            type: EntityIdentifier.TYPES.CPF,
          },
        );

        if (cpfIdentifier && cpfIdentifier.userId) {
          user = await this.usersRepository.findById(
            cpfIdentifier.userId.toString(),
          );
        }
      }

      // Create user if not found
      if (!user) {
        user = await this.createUser(customerData);

        await this.createIdentifiers(
          user,
          customerData.id,
          customerData.document,
        );
      } else {
        // Update phone if not set and valid
        if (
          !user.get('phone') &&
          customerData.phone &&
          this.isValidPhone(customerData.phone)
        ) {
          user.update({ phone: customerData.phone });
          await this.usersRepository.save(user);
        }

        // Handle email merge if real email discovered
        if (user.get('email') === customerData.id && customerData.email) {
          await this.handleEmailMerge(user, customerData.email);
        }
      }

      return user;
    } catch {
      return null;
    }
  }

  private async createUser(customerData: CustomerData): Promise<User> {
    try {
      const email = customerData.email || customerData.id;
      const randomPassword = randomBytes(16).toString('hex');
      const hashedPassword = await this.hashGenerator.hash(randomPassword);

      const phone = this.isValidPhone(customerData.phone)
        ? customerData.phone
        : '';

      const user = User.create({
        name: customerData.name,
        email: email,
        password: hashedPassword,
        phone: phone || '',
        document: (customerData.document || '').replaceAll(/\D/gm, ''),
      });

      await this.usersRepository.create(user);

      this.logger.log(
        `Created user ${user.id} for OpenDelivery customer ${customerData.id}`,
      );

      return user;
    } catch (error) {
      this.logger.error(
        `Error creating user for customer ${customerData.id}:`,
        error,
      );
      throw error;
    }
  }

  private async createIdentifiers(
    user: User,
    customerId: string,
    document?: string,
  ): Promise<void> {
    try {
      const openDeliveryIdentifier = EntityIdentifier.create({
        value: customerId,
        type: EntityIdentifier.TYPES.OPENDELIVERY_CUSTOMER_ID,
        userId: user.id,
      });
      await this.entityIdentifiersRepository.create(openDeliveryIdentifier);
    } catch (error) {
      this.logger.warn(
        `Failed to create OpenDelivery identifier for user ${user.id}:`,
        error,
      );
    }

    if (document) {
      try {
        const cpfEntityIdentifier = EntityIdentifier.create({
          value: document,
          type: EntityIdentifier.TYPES.CPF,
          userId: user.id,
        });
        await this.entityIdentifiersRepository.create(cpfEntityIdentifier);
      } catch (error) {
        this.logger.warn(
          `Failed to create CPF identifier for user ${user.id}:`,
          error,
        );
      }
    }
  }

  private isValidPhone(phone?: string): boolean {
    if (!phone) {
      return false;
    }
    // Filter out call center numbers
    return !phone.startsWith('0800') && !phone.startsWith('ENC_');
  }

  private async handleEmailMerge(
    openDeliveryUser: User,
    realEmail: string,
  ): Promise<void> {
    try {
      const existingUser = await this.usersRepository.findByEmail(realEmail);

      if (existingUser) {
        const userMergedEvent = new UserMergedEvent(
          openDeliveryUser,
          existingUser,
        );
        existingUser.addDomainEvent(userMergedEvent);
        await this.usersRepository.save(existingUser);

        this.logger.log(
          `Dispatched merge event for OpenDelivery user ${openDeliveryUser.id} into existing user ${existingUser.id} with email ${realEmail}`,
        );
      } else {
        openDeliveryUser.update({ email: realEmail });
        await this.usersRepository.save(openDeliveryUser);

        this.logger.log(
          `Updated OpenDelivery user ${openDeliveryUser.id} email to ${realEmail}`,
        );
      }
    } catch (error) {
      this.logger.error(
        `Error handling email merge for user ${openDeliveryUser.id}:`,
        error,
      );
    }
  }
}
