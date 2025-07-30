import { Either, right } from '@/core/either';
import { Amount } from '@/core/entities/amount';
import { UniqueEntityID } from '@/core/entities/unique-entity-id';
import { Injectable, Logger } from '@nestjs/common';

import { CompanyUserMetricsRepository } from '../../repositories';

interface MergeCompanyUserMetricsUseCaseRequest {
  oldUserId: string;
  newUserId: string;
}

type MergeCompanyUserMetricsUseCaseResponse = Either<never, void>;

@Injectable()
export class MergeCompanyUserMetricsUseCase {
  private readonly logger = new Logger(MergeCompanyUserMetricsUseCase.name);

  constructor(
    private companyUserMetricsRepository: CompanyUserMetricsRepository,
  ) {}

  async execute({
    oldUserId,
    newUserId,
  }: MergeCompanyUserMetricsUseCaseRequest): Promise<MergeCompanyUserMetricsUseCaseResponse> {
    this.logger.log(
      `Starting company metrics merge: ${oldUserId} -> ${newUserId}`,
    );

    const oldUserMetrics =
      await this.companyUserMetricsRepository.findManyByUser(oldUserId);

    for (const oldMetric of oldUserMetrics) {
      const companyId = oldMetric.companyId.toString();

      const existingNewMetric =
        await this.companyUserMetricsRepository.findByUserAndCompany(
          newUserId,
          companyId,
        );

      if (existingNewMetric) {
        const newTotalOrders =
          existingNewMetric.totalOrders + oldMetric.totalOrders;
        const newTotalPurchases = new Amount()
          .set(existingNewMetric.totalPurchases)
          .add(oldMetric.totalPurchases);

        const newAverageTicket =
          newTotalOrders > 0
            ? new Amount().set(newTotalPurchases).div(newTotalOrders)
            : new Amount();

        const newLastPurchaseDate = this.getLatestPurchaseDate(
          existingNewMetric.lastPurchaseDate,
          oldMetric.lastPurchaseDate,
        );

        existingNewMetric.updateMetrics(
          oldMetric.totalPurchases,
          oldMetric.lastPurchaseDate || new Date(),
        );

        existingNewMetric.update({
          totalOrders: newTotalOrders,
          totalPurchases: newTotalPurchases,
          averageTicket: newAverageTicket,
          lastPurchaseDate: newLastPurchaseDate,
        });

        await this.companyUserMetricsRepository.save(existingNewMetric);

        await this.companyUserMetricsRepository.delete(oldMetric);

        this.logger.log(
          `Merged metrics for company ${companyId}: orders=${newTotalOrders}, purchases=${newTotalPurchases.float}`,
        );
      } else {
        oldMetric.update({
          userId: new UniqueEntityID(newUserId),
        });

        await this.companyUserMetricsRepository.save(oldMetric);

        this.logger.log(
          `Transferred metrics for company ${companyId} to new user`,
        );
      }
    }

    this.logger.log(
      `Completed company metrics merge: ${oldUserId} -> ${newUserId}`,
    );
    return right(undefined);
  }

  private getLatestPurchaseDate(
    date1?: Date | null,
    date2?: Date | null,
  ): Date | null {
    if (!date1 && !date2) return null;
    if (!date1) return date2!;
    if (!date2) return date1;
    return date1 > date2 ? date1 : date2;
  }
}
