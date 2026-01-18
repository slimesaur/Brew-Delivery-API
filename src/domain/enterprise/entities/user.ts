import { Amount } from '@/core/entities/amount';
import { Entity } from '@/core/entities/entity';
import { UniqueEntityID } from '@/core/entities/unique-entity-id';
import { Optional } from '@/core/types/optional';

import { CompanyUserMetrics } from './company-user-metrics';

export interface UserProps {
  name: string;
  email: string;
  password: string;
  phone: string;
  document: string;
  createdAt: Date;
  updatedAt?: Date | null;
  deletedAt?: Date | null;
  lastPurchaseDate?: Date | null;
  totalPurchases?: Amount;
  totalOrders?: number;
  averageTicket?: Amount;
  companyId?: UniqueEntityID | null;
  isAdmin?: boolean | null;
  isEmployee?: boolean | null;
  isBlocked?: boolean | null;
  companyMetrics?: CompanyUserMetrics | null;
  defaultAddressId?: UniqueEntityID | null;
}

export class User extends Entity<UserProps> {
  static readonly ROLES = {
    USER: 'user',
    ADMIN: 'admin',
    EMPLOYEE: 'employee',
  };

  get isInactive() {
    return Boolean(!!this.props.deletedAt || this.props.isBlocked);
  }

  get roles() {
    const roles = [User.ROLES.USER];

    if (this.isAdmin) {
      roles.push(User.ROLES.ADMIN);
    }

    if (this.isEmployee) {
      roles.push(User.ROLES.EMPLOYEE);
    }

    return roles;
  }

  set companyId(companyId: UniqueEntityID | null) {
    this.props.companyId = companyId;
    this.props.isEmployee = Boolean(companyId);
  }

  get companyId() {
    return this.props.companyId ? this.props.companyId : null;
  }

  set isAdmin(isAdmin: boolean | null) {
    this.props.isAdmin = isAdmin;
  }

  get isAdmin() {
    return Boolean(this.props.isAdmin);
  }

  get isEmployee() {
    return this.isAdmin || Boolean(this.props.isEmployee || this.companyId);
  }

  get totalPurchases() {
    if (this.props.companyMetrics) {
      return this.props.companyMetrics.totalPurchases;
    }
    return this.props.totalPurchases || new Amount();
  }

  get totalOrders() {
    if (this.props.companyMetrics) {
      return this.props.companyMetrics.totalOrders;
    }
    return this.props.totalOrders || 0;
  }

  get averageTicket() {
    if (this.props.companyMetrics) {
      return this.props.companyMetrics.averageTicket;
    }
    return this.props.averageTicket || new Amount();
  }

  get lastPurchaseDate() {
    if (this.props.companyMetrics) {
      return this.props.companyMetrics.lastPurchaseDate;
    }
    return this.props.lastPurchaseDate;
  }

  get companyMetrics() {
    return this.props.companyMetrics;
  }

  get defaultAddressId() {
    return this.props.defaultAddressId ?? null;
  }

  set defaultAddressId(defaultAddressId: UniqueEntityID | null) {
    this.props.defaultAddressId = defaultAddressId;
    this.touch();
  }

  public updateGlobalMetrics(
    totalPurchases: Amount,
    totalOrders: number,
    lastPurchaseDate: Date,
  ) {
    this.props.totalPurchases = totalPurchases;
    this.props.totalOrders = totalOrders;
    this.props.averageTicket =
      totalOrders > 0
        ? new Amount().set(totalPurchases).div(totalOrders)
        : new Amount();
    this.props.lastPurchaseDate = lastPurchaseDate;

    this.touch();
  }

  public toggle() {
    this.props.isBlocked = !this.props.isBlocked;

    this.touch();
  }

  static create(
    props: Optional<UserProps, 'createdAt'>,
    id?: UniqueEntityID,
  ): User {
    const user = new User(
      {
        ...props,
        createdAt: props.createdAt ?? new Date(),
      },
      id,
    );

    return user;
  }
}
