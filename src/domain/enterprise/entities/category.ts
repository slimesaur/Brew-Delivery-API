import { Entity } from '@/core/entities/entity';
import { UniqueEntityID } from '@/core/entities/unique-entity-id';
import { Optional } from '@/core/types/optional';

export interface CategoryProps {
  name: string;
  createdAt: Date;
  updatedAt?: Date;
  deletedAt?: Date | null;
  parentId?: UniqueEntityID;
  attachmentId: UniqueEntityID;
}

export class Category extends Entity<CategoryProps> {
  get name() {
    return this.props.name;
  }

  get createdAt() {
    return this.props.createdAt;
  }

  get updatedAt() {
    return this.props.updatedAt;
  }

  get parentId() {
    return this.props.parentId;
  }

  get attachmentId() {
    return this.props.attachmentId;
  }

  static create(
    props: Optional<CategoryProps, 'createdAt'>,
    id?: UniqueEntityID,
  ): Category {
    const category = new Category(
      {
        ...props,
        createdAt: props.createdAt ?? new Date(),
      },
      id,
    );

    return category;
  }
}
