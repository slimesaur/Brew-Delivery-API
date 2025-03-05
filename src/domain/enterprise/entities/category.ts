import { Entity } from '@/core/entities/entity';
import { UniqueEntityID } from '@/core/entities/unique-entity-id';
import { Optional } from '@/core/types/optional';

import { Attachment } from './attachment';

export interface CategoryProps {
  name: string;
  createdAt: Date;
  description?: string | null;
  sequence?: number | null;
  updatedAt?: Date;
  deletedAt?: Date | null;
  parentId?: UniqueEntityID | null;
  imageId?: UniqueEntityID | null;
  selectedImageId?: UniqueEntityID | null;
  image?: Attachment;
  selectedImage?: Attachment;
}

export class Category extends Entity<CategoryProps> {
  public toggle() {
    this.props.deletedAt = this.props.deletedAt ? null : new Date();
    this.touch();
  }

  static create(
    props: Optional<CategoryProps, 'createdAt'>,
    id?: UniqueEntityID,
  ): Category {
    const category = new Category(
      {
        ...props,
        createdAt: props.createdAt ?? new Date(),
        sequence: props.sequence ?? 0,
      },
      id,
    );

    return category;
  }
}
