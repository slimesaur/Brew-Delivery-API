import { Entity } from '@/core/entities/entity';
import { UniqueEntityID } from '@/core/entities/unique-entity-id';
import { Optional } from '@/core/types/optional';

export interface ProductTemplateProps {
  name: string;
  sku: string;
  description: string;
  sequence: number;
  attachmentId: UniqueEntityID;
  categoryId: UniqueEntityID;
  subCategoryId: UniqueEntityID;
  brandId: UniqueEntityID;
  standardPrice: number;
  metadata: Record<string, any>;
  createdAt: Date;
  updatedAt?: Date | null;
  deletedAt?: Date | null;
}

export class ProductTemplate extends Entity<ProductTemplateProps> {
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
