import { Company, Order } from '@/domain/enterprise/entities';

export abstract class Invoice {
  abstract generate(order: Order, company: Company): Promise<void>;
}
