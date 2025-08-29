import { Amount } from '@/core/entities/amount';
import { Entity } from '@/core/entities/entity';
import { UniqueEntityID } from '@/core/entities/unique-entity-id';
import { Optional } from '@/core/types/optional';

export interface CompanyUserMetricsProps {
  userId: UniqueEntityID;
  companyId: UniqueEntityID;
  totalOrders: number;
  totalPurchases: Amount;
  averageTicket: Amount;
  lastPurchaseDate?: Date | null;
  createdAt: Date;
  updatedAt?: Date | null;
}

export class CompanyUserMetrics extends Entity<CompanyUserMetricsProps> {
  get userId() {
    return this.props.userId;
  }

  get companyId() {
    return this.props.companyId;
  }

  get totalOrders() {
    return this.props.totalOrders;
  }

  get totalPurchases() {
    return this.props.totalPurchases;
  }

  get averageTicket() {
    return this.props.averageTicket;
  }

  get lastPurchaseDate() {
    return this.props.lastPurchaseDate;
  }

  get createdAt() {
    return this.props.createdAt;
  }

  get updatedAt() {
    return this.props.updatedAt;
  }

  public updateMetrics(orderValue: Amount, orderDate: Date) {
    const newTotalOrders = this.props.totalOrders + 1;
    const newTotalPurchases = new Amount()
      .set(this.props.totalPurchases)
      .add(orderValue);

    const newAverageTicket = new Amount()
      .set(newTotalPurchases)
      .div(newTotalOrders);

    this.props.totalOrders = newTotalOrders;
    this.props.totalPurchases = newTotalPurchases;
    this.props.averageTicket = newAverageTicket;
    this.props.lastPurchaseDate = orderDate;

    this.touch();
  }

  public decrementMetrics(orderValue: Amount) {
    if (this.props.totalOrders <= 0) return;

    const newTotalOrders = Math.max(this.props.totalOrders - 1, 0);
    const newTotalPurchases = new Amount()
      .set(this.props.totalPurchases)
      .sub(orderValue);

    if (newTotalPurchases.float < 0) {
      newTotalPurchases.set({ amount: 0 });
    }

    const newAverageTicket = new Amount();

    if (newTotalOrders > 0)
      newAverageTicket.set(newTotalPurchases).div(newTotalOrders);

    this.props.totalOrders = newTotalOrders;
    this.props.totalPurchases = newTotalPurchases;
    this.props.averageTicket = newAverageTicket;

    this.touch();
  }

  static create(
    props: Optional<
      CompanyUserMetricsProps,
      'createdAt' | 'totalOrders' | 'totalPurchases' | 'averageTicket'
    >,
    id?: UniqueEntityID,
  ): CompanyUserMetrics {
    const metrics = new CompanyUserMetrics(
      {
        totalOrders: 0,
        totalPurchases: new Amount(),
        averageTicket: new Amount(),
        ...props,
        createdAt: props.createdAt ?? new Date(),
      },
      id,
    );

    return metrics;
  }
}
