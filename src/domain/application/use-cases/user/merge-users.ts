import { Either, left, right } from '@/core/either';
import { Amount } from '@/core/entities/amount';
import { ResourceNotFoundError } from '@/core/errors';
import { User } from '@/domain/enterprise/entities';
import { Injectable, Logger } from '@nestjs/common';

import {
  UsersRepository,
  EntityIdentifiersRepository,
  OrdersRepository,
  NotificationsRepository,
  CompanyUserMetricsRepository,
  BansRepository,
  CouponsRepository,
} from '../../repositories';
import { MergeCompanyUserMetricsUseCase } from './merge-company-user-metrics';

interface MergeUsersUseCaseRequest {
  oldUserId: string;
  newUserId: string;
}

type MergeUsersUseCaseResponse = Either<
  ResourceNotFoundError,
  {
    user: User;
  }
>;

@Injectable()
export class MergeUsersUseCase {
  private readonly logger = new Logger(MergeUsersUseCase.name);

  constructor(
    private usersRepository: UsersRepository,
    private entityIdentifiersRepository: EntityIdentifiersRepository,
    private ordersRepository: OrdersRepository,
    private notificationsRepository: NotificationsRepository,
    private companyUserMetricsRepository: CompanyUserMetricsRepository,
    private bansRepository: BansRepository,
    private couponsRepository: CouponsRepository,
    private mergeCompanyUserMetricsUseCase: MergeCompanyUserMetricsUseCase,
  ) {}

  async execute({
    oldUserId,
    newUserId,
  }: MergeUsersUseCaseRequest): Promise<MergeUsersUseCaseResponse> {
    const oldUser = await this.usersRepository.findById(oldUserId);

    if (!oldUser) {
      return left(new ResourceNotFoundError('id', oldUserId));
    }

    const newUser = await this.usersRepository.findById(newUserId);

    if (!newUser) {
      return left(new ResourceNotFoundError('id', newUserId));
    }

    try {
      this.logger.log(`Starting user merge: ${oldUserId} -> ${newUserId}`);

      // 1. Transfer all entity identifiers from old user to new user
      const oldEntityIdentifiers =
        await this.entityIdentifiersRepository.findByUserId({
          userId: oldUser.id,
        });

      for (const identifier of oldEntityIdentifiers) {
        identifier.update({ userId: newUser.id });
        await this.entityIdentifiersRepository.save(identifier);
      }
      this.logger.log(`Transferred ${oldEntityIdentifiers.length} identifiers`);

      // 2. Update order references (client, created_by, approved_by, etc.)
      await this.ordersRepository.updateUserReferences(oldUserId, newUserId);
      this.logger.log('Updated order references');

      // 3. Transfer notifications
      await this.notificationsRepository.updateUserReferences(
        oldUserId,
        newUserId,
      );
      this.logger.log('Updated notification references');

      // 4. Merge company user metrics using dedicated use case
      await this.mergeCompanyUserMetricsUseCase.execute({
        oldUserId,
        newUserId,
      });
      this.logger.log('Merged company user metrics');

      // 5. Update ban records
      await this.bansRepository.updateUserReferences(oldUserId, newUserId);
      this.logger.log('Updated ban references');

      // 6. Update coupon user associations
      await this.couponsRepository.updateUserReferences(oldUserId, newUserId);
      this.logger.log('Updated coupon references');

      // 7. Delete the old user from the database
      await this.usersRepository.delete(oldUser);
      this.logger.log('Deleted old user from database');

      // 8. Recalculate global metrics for the new user
      await this.recalculateUserGlobalMetrics(newUser);
      this.logger.log('Recalculated global user metrics');

      // 9. Save the new user with updated metrics
      await this.usersRepository.save(newUser);

      this.logger.log(
        `Successfully completed user merge: ${oldUserId} -> ${newUserId}`,
      );
    } catch (error) {
      this.logger.error(
        `Error during user merge ${oldUserId} -> ${newUserId}:`,
        error,
      );
      throw error;
    }

    return right({
      user: newUser,
    });
  }

  private async recalculateUserGlobalMetrics(user: User): Promise<void> {
    const userId = user.id.toString();

    // Get all company metrics for this user
    const allMetrics =
      await this.companyUserMetricsRepository.findManyByUser(userId);

    // Calculate aggregated values
    const totalOrders = allMetrics.reduce(
      (sum, metric) => sum + metric.totalOrders,
      0,
    );

    const totalPurchases = allMetrics.reduce(
      (sum, metric) => sum.add(metric.totalPurchases),
      new Amount(),
    );

    // Find the latest purchase date across all companies
    const lastPurchaseDate =
      allMetrics
        .filter((metric) => metric.lastPurchaseDate)
        .sort(
          (a, b) =>
            (b.lastPurchaseDate?.getTime() || 0) -
            (a.lastPurchaseDate?.getTime() || 0),
        )[0]?.lastPurchaseDate || null;

    // Update user's global metrics
    if (lastPurchaseDate) {
      user.updateGlobalMetrics(totalPurchases, totalOrders, lastPurchaseDate);
    }
  }
}
