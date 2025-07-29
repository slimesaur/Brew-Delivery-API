import { Entity } from '@/core/entities/entity';
import { UniqueEntityID } from '@/core/entities/unique-entity-id';
import { BadError, BadFormattedError } from '@/core/errors';
import { Optional } from '@/core/types/optional';

export interface UserIdentifierProps {
  value: string;
  type: string;
  userId: UniqueEntityID;
  companyId?: UniqueEntityID | null;
  createdAt: Date;
  updatedAt?: Date | null;
}

export class UserIdentifier extends Entity<UserIdentifierProps> {
  static readonly TYPES = {
    IFOOD_CUSTOMER_ID: 'IFOOD_CUSTOMER_ID',
    CPF: 'CPF',
    EMAIL: 'EMAIL',
    PHONE: 'PHONE',
    BLING_CUSTOMER_ID: 'BLING_CUSTOMER_ID',
  } as const;

  get value() {
    return this.props.value;
  }

  get type() {
    return this.props.type;
  }

  get userId() {
    return this.props.userId;
  }

  get companyId() {
    return this.props.companyId;
  }

  get createdAt() {
    return this.props.createdAt;
  }

  get updatedAt() {
    return this.props.updatedAt;
  }

  public isType(type: string): boolean {
    return this.props.type === type;
  }

  public isForCompany(companyId: UniqueEntityID): boolean {
    return this.props.companyId?.equals(companyId) ?? false;
  }

  public isGlobal(): boolean {
    return this.props.companyId === null || this.props.companyId === undefined;
  }

  static create(
    props: Optional<UserIdentifierProps, 'createdAt'>,
    id?: UniqueEntityID,
  ): UserIdentifier {
    const validTypes = Object.values(UserIdentifier.TYPES);
    if (!validTypes.includes(props.type as any)) {
      throw new BadFormattedError(props.type, validTypes);
    }

    if (!props.value || props.value.trim().length === 0) {
      throw new BadError('Invalid type', { value: props.value });
    }

    const userIdentifier = new UserIdentifier(
      {
        ...props,
        createdAt: props.createdAt ?? new Date(),
      },
      id,
    );

    return userIdentifier;
  }
}
