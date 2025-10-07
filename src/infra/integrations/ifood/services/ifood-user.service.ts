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
export class IfoodUserService {
  private readonly logger = new Logger(IfoodUserService.name);

  constructor(
    private usersRepository: UsersRepository,
    private entityIdentifiersRepository: EntityIdentifiersRepository,
    private hashGenerator: HashGenerator,
  ) {}

  async getUser(customerData: CustomerData): Promise<User | null> {
    try {
      let user: User | null = null;
      let ifoodIdentifier: EntityIdentifier | null = null;
      let cpfIdentifier: EntityIdentifier | null = null;

      ifoodIdentifier = await this.entityIdentifiersRepository.findByIdentifier(
        {
          value: customerData.id,
          type: EntityIdentifier.TYPES.IFOOD_CUSTOMER_ID,
        },
      );

      if (ifoodIdentifier && ifoodIdentifier.userId) {
        user = await this.usersRepository.findById(
          ifoodIdentifier.userId.toString(),
        );
      }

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

      if (!user) {
        user = await this.createUser(customerData);

        await this.createIdentifiers(
          user,
          customerData.id,
          customerData.document,
        );
      } else {
        if (
          !user.get('phone') &&
          customerData.phone &&
          this.isValidPhone(customerData.phone)
        ) {
          user.update({ phone: customerData.phone });
          await this.usersRepository.save(user);
        }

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
        `Created user ${user.id} for iFood customer ${customerData.id}`,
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
      const ifoodEntityIdentifier = EntityIdentifier.create({
        value: customerId,
        type: EntityIdentifier.TYPES.IFOOD_CUSTOMER_ID,
        userId: user.id,
      });
      await this.entityIdentifiersRepository.create(ifoodEntityIdentifier);
    } catch (error) {
      this.logger.warn(
        `Failed to create iFood identifier for user ${user.id}:`,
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
    return !phone.startsWith('0800');
  }

  private async handleEmailMerge(
    ifoodUser: User,
    realEmail: string,
  ): Promise<void> {
    try {
      // Check if a user with the real email already exists
      const existingUser = await this.usersRepository.findByEmail(realEmail);

      if (existingUser) {
        // Dispatch event to merge ifoodUser into existingUser
        const userMergedEvent = new UserMergedEvent(ifoodUser, existingUser);
        existingUser.addDomainEvent(userMergedEvent);
        await this.usersRepository.save(existingUser);

        this.logger.log(
          `Dispatched merge event for iFood user ${ifoodUser.id} into existing user ${existingUser.id} with email ${realEmail}`,
        );
      } else {
        // Update ifoodUser's email to the real email
        ifoodUser.update({ email: realEmail });
        await this.usersRepository.save(ifoodUser);

        this.logger.log(
          `Updated iFood user ${ifoodUser.id} email from @ifood.com.br to ${realEmail}`,
        );
      }
    } catch (error) {
      this.logger.error(
        `Error handling email merge for user ${ifoodUser.id}:`,
        error,
      );
    }
  }
}
