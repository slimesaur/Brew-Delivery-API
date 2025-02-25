import { Entity } from '@/core/entities/entity';
import { UniqueEntityID } from '@/core/entities/unique-entity-id';
import { Optional } from '@/core/types/optional';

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
  totalPurchases?: number;
  companyId?: UniqueEntityID | null;
  isAdmin?: boolean | null;
  isEmployee?: boolean | null;
  isBlocked?: boolean | null;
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

    if (this.props.isAdmin) {
      roles.push(User.ROLES.ADMIN);
    }

    if (this.props.isEmployee) {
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
    return Boolean(this.props.isEmployee || this.companyId);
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
