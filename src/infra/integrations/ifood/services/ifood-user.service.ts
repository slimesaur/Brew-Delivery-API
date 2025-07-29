import { HashGenerator } from '@/domain/application/cryptography/hash-generator';
import {
  UserIdentifiersRepository,
  UsersRepository,
} from '@/domain/application/repositories';
import { UserIdentifier, User } from '@/domain/enterprise/entities';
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
    private userIdentifiersRepository: UserIdentifiersRepository,
    private hashGenerator: HashGenerator,
  ) {}

  async getUser(customerData: CustomerData): Promise<User | null> {
    try {
      let user: User | null = null;
      let ifoodIdentifier: UserIdentifier | null = null;
      let cpfIdentifier: UserIdentifier | null = null;

      // Try to find user by iFood customer ID
      ifoodIdentifier = await this.userIdentifiersRepository.findByIdentifier({
        value: customerData.id,
        type: UserIdentifier.TYPES.IFOOD_CUSTOMER_ID,
      });

      if (ifoodIdentifier) {
        user = await this.usersRepository.findById(
          ifoodIdentifier.userId.toString(),
        );
      }

      // Try to find user by CPF if not found and document is provided
      if (!user && customerData.document) {
        cpfIdentifier = await this.userIdentifiersRepository.findByIdentifier({
          value: customerData.document,
          type: UserIdentifier.TYPES.CPF,
        });

        if (cpfIdentifier) {
          user = await this.usersRepository.findById(
            cpfIdentifier.userId.toString(),
          );
        }
      }

      // Create user if not found
      if (!user) {
        user = await this.createUser(customerData);

        // Create identifiers for new user
        await this.createIdentifiers(
          user,
          customerData.id,
          customerData.document,
        );
      }

      return user;
    } catch {
      return null;
    }
  }

  private async createUser(customerData: CustomerData): Promise<User> {
    try {
      const email = customerData.email || `${customerData.id}@ifood.com.br`;
      const randomPassword = randomBytes(16).toString('hex');
      const hashedPassword = await this.hashGenerator.hash(randomPassword);

      const user = User.create({
        name: customerData.name,
        email: email,
        password: hashedPassword,
        phone: customerData.phone || '+5541000000000',
        document: (customerData.document || '').replaceAll('D', ''),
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
    // Create iFood identifier
    try {
      const ifoodUserIdentifier = UserIdentifier.create({
        value: customerId,
        type: UserIdentifier.TYPES.IFOOD_CUSTOMER_ID,
        userId: user.id,
      });
      await this.userIdentifiersRepository.create(ifoodUserIdentifier);
    } catch (error) {
      this.logger.warn(
        `Failed to create iFood identifier for user ${user.id}:`,
        error,
      );
    }

    // Create CPF identifier if document is provided
    if (document) {
      try {
        const cpfUserIdentifier = UserIdentifier.create({
          value: document,
          type: UserIdentifier.TYPES.CPF,
          userId: user.id,
        });
        await this.userIdentifiersRepository.create(cpfUserIdentifier);
      } catch (error) {
        this.logger.warn(
          `Failed to create CPF identifier for user ${user.id}:`,
          error,
        );
      }
    }
  }
}
