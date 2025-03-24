import { Amount } from '@/core/entities/amount';
import { Entity } from '@/core/entities/entity';
import { UniqueEntityID } from '@/core/entities/unique-entity-id';
import { Optional } from '@/core/types/optional';

export interface ProductTemplateProps {
  name: string;
  sku?: string | null;
  ean?: string | null;
  description?: string | null;
  sequence?: number | null;
  attachmentId?: UniqueEntityID | null;
  attachmentUrl?: string;
  categoryId?: UniqueEntityID | null;
  subCategoryId?: UniqueEntityID | null;
  standardPrice: Amount;
  metadata: Record<string, any>;
  createdAt: Date;
  updatedAt?: Date;
  deletedAt?: Date | null;
}

export class ProductTemplate extends Entity<ProductTemplateProps> {
  static create(
    props: Optional<ProductTemplateProps, 'createdAt'>,
    id?: UniqueEntityID,
  ) {
    const template = new ProductTemplate(
      {
        ...props,
        createdAt: props.createdAt ?? new Date(),
      },
      id,
    );

    return template;
  }

  public toggle() {
    this.props.deletedAt = this.props.deletedAt ? null : new Date();
    this.touch();
  }

  set metadata(metadata: Record<string, any>) {
    const old = this.props.metadata || {};

    this.props.metadata = { ...old, ...metadata };
  }
}
