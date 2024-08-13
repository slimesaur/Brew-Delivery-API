import { Amount } from '@/core/entities/amount';
import { Entity } from '@/core/entities/entity';
import { UniqueEntityID } from '@/core/entities/unique-entity-id';
import { Optional } from '@/core/types/optional';

export interface ProductProductProps {
  companyId: UniqueEntityID;
  productTemplateId: UniqueEntityID;
  price: Amount;
  active: boolean;
  createdAt: Date;
  updatedAt?: Date;
  deletedAt?: Date | null;
}

export class ProductProduct extends Entity<ProductProductProps> {
  get companyId() {
    return this.props.companyId;
  }

  get productTemplateId() {
    return this.props.productTemplateId;
  }

  get price() {
    return this.props.price;
  }

  get active() {
    return this.props.active;
  }

  get createdAt() {
    return this.props.createdAt;
  }

  get updatedAt() {
    return this.props.updatedAt;
  }

  get deletedAt() {
    return this.props.deletedAt;
  }

  static create(
    props: Optional<ProductProductProps, 'createdAt'>,
    id?: UniqueEntityID,
  ) {
    const product = new ProductProduct(
      {
        ...props,
        createdAt: props.createdAt ?? new Date(),
      },
      id,
    );

    return product;
  }
}
