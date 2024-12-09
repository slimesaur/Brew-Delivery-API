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
  metadata: Record<string, any>;
}

export class ProductProduct extends Entity<ProductProductProps> {
  public toggle() {
    this.props.active = !this.props.active;
    this.touch();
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
