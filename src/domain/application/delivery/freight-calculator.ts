import { Amount } from '@/core/entities/amount';
import { Company, Freight, Order } from '@/domain/enterprise/entities';

export abstract class FreightCalculator {
  abstract calculate(
    order: Order,
    company: Company,
    freight: Freight,
  ): Promise<Amount>;
}
