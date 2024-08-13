import { Amount } from '@/core/entities/amount';
import { Entity } from '@/core/entities/entity';
import { UniqueEntityID } from '@/core/entities/unique-entity-id';
import { Optional } from '@/core/types/optional';

export interface ProductTemplateProps {
  name: string;
  sku?: string | null;
  description?: string | null;
  sequence?: number | null;
  attachmentId?: UniqueEntityID | null;
  categoryId?: UniqueEntityID | null;
  subCategoryId?: UniqueEntityID | null;
  standardPrice: Amount;
  metadata: Record<string, any>;
  createdAt: Date;
  updatedAt?: Date;
  deletedAt?: Date | null;
}

export class ProductTemplate extends Entity<ProductTemplateProps> {
  get name() {
    return this.props.name;
  }

  get sku() {
    return this.props.sku;
  }

  get description() {
    return this.props.description;
  }

  get sequence() {
    return this.props.sequence;
  }

  get attachmentId() {
    return this.props.attachmentId;
  }

  get categoryId() {
    return this.props.categoryId;
  }

  get subCategoryId() {
    return this.props.subCategoryId;
  }

  get standardPrice() {
    return this.props.standardPrice;
  }

  get metadata() {
    return this.props.metadata;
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
    props: Optional<ProductTemplateProps, 'createdAt'>,
    id?: UniqueEntityID,
  ) {
    const producttemplate = new ProductTemplate(
      {
        ...props,
        createdAt: props.createdAt ?? new Date(),
      },
      id,
    );

    return producttemplate;
  }
}
