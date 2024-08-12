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
  companyId?: UniqueEntityID | null;
  isAdmin?: boolean | null;
  isEmployee?: boolean | null;
}

export class User extends Entity<UserProps> {
  static readonly ROLES = {
    USER: 'user',
    ADMIN: 'admin',
    EMPLOYEE: 'employee',
  };

  get name() {
    return this.props.name;
  }

  get email() {
    return this.props.email;
  }

  get password() {
    return this.props.password;
  }

  get createdAt() {
    return this.props.createdAt;
  }

  get updatedAt() {
    return this.props.updatedAt;
  }

  get phone() {
    return this.props.phone;
  }

  get companyId() {
    return this.props.companyId;
  }

  get isEmployee() {
    return this.props.isEmployee;
  }

  get isAdmin() {
    return this.props.isAdmin;
  }

  get document() {
    return this.props.document;
  }

  get roles() {
    let roles = [User.ROLES.USER];

    if (this.isAdmin) {
      roles.push(User.ROLES.ADMIN);
    }

    if (this.isEmployee) {
      roles.push(User.ROLES.EMPLOYEE);
    }

    return roles;
  }

  protected touch() {
    this.props.updatedAt = new Date();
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
