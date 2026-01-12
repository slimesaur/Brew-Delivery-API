import { Entity } from '@/core/entities/entity';
import { UniqueEntityID } from '@/core/entities/unique-entity-id';
import { BadError } from '@/core/errors';
import { Optional } from '@/core/types/optional';

export type EntityType = 'user' | 'product_template' | 'category';

export interface EntityIdentifierProps {
  value: string;
  type: string;
  userId?: UniqueEntityID | null;
  productTemplateId?: UniqueEntityID | null;
  categoryId?: UniqueEntityID | null;
  companyId?: UniqueEntityID | null;
  createdAt: Date;
  updatedAt?: Date | null;
}

export class EntityIdentifier extends Entity<EntityIdentifierProps> {
  static readonly TYPES = {
    // User identifiers
    IFOOD_CUSTOMER_ID: 'IFOOD_CUSTOMER_ID',
    OPENDELIVERY_CUSTOMER_ID: 'OPENDELIVERY_CUSTOMER_ID',
    CPF: 'CPF',
    EMAIL: 'EMAIL',
    PHONE: 'PHONE',
    BLING_CUSTOMER_ID: 'BLING_CUSTOMER_ID',

    // Product identifiers
    IFOOD_PRODUCT_ID: 'IFOOD_PRODUCT_ID',
    OPENDELIVERY_PRODUCT_ID: 'OPENDELIVERY_PRODUCT_ID',
    BLING_PRODUCT_ID: 'BLING_PRODUCT_ID',
    EXTERNAL_PRODUCT_SKU: 'EXTERNAL_PRODUCT_SKU',
    EXTERNAL_PRODUCT_EAN: 'EXTERNAL_PRODUCT_EAN',

    // Category identifiers
    IFOOD_CATEGORY_ID: 'IFOOD_CATEGORY_ID',
    OPENDELIVERY_CATEGORY_ID: 'OPENDELIVERY_CATEGORY_ID',
    BLING_CATEGORY_ID: 'BLING_CATEGORY_ID',
    EXTERNAL_CATEGORY_ID: 'EXTERNAL_CATEGORY_ID',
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

  get productTemplateId() {
    return this.props.productTemplateId;
  }

  get categoryId() {
    return this.props.categoryId;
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

  public isForUser(): boolean {
    return this.props.userId !== null && this.props.userId !== undefined;
  }

  public isForProduct(): boolean {
    return (
      this.props.productTemplateId !== null &&
      this.props.productTemplateId !== undefined
    );
  }

  public isForCategory(): boolean {
    return (
      this.props.categoryId !== null && this.props.categoryId !== undefined
    );
  }

  public getEntityId(): UniqueEntityID | null {
    if (this.isForUser()) {
      return this.props.userId!;
    }
    if (this.isForProduct()) {
      return this.props.productTemplateId!;
    }
    if (this.isForCategory()) {
      return this.props.categoryId!;
    }
    return null;
  }

  public getEntityType(): EntityType | null {
    if (this.isForUser()) return 'user';
    if (this.isForProduct()) return 'product_template';
    if (this.isForCategory()) return 'category';
    return null;
  }

  static create(
    props: Optional<EntityIdentifierProps, 'createdAt'>,
    id?: UniqueEntityID,
  ): EntityIdentifier {
    if (!props.value || props.value.trim().length === 0) {
      throw new BadError('Invalid value', { value: props.value });
    }

    // Validate that exactly one entity ID is provided
    const entityIds = [props.userId, props.productTemplateId, props.categoryId];
    const definedIds = entityIds.filter(
      (id) => id !== null && id !== undefined,
    );

    if (definedIds.length === 0) {
      throw new BadError('At least one entity ID must be provided', {
        userId: props.userId,
        productTemplateId: props.productTemplateId,
        categoryId: props.categoryId,
      });
    }

    if (definedIds.length > 1) {
      throw new BadError('Only one entity ID can be provided', {
        userId: props.userId,
        productTemplateId: props.productTemplateId,
        categoryId: props.categoryId,
      });
    }

    const entityIdentifier = new EntityIdentifier(
      {
        ...props,
        createdAt: props.createdAt ?? new Date(),
      },
      id,
    );

    return entityIdentifier;
  }
}
