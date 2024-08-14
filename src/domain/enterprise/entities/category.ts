import { Entity } from '@/core/entities/entity';
import { UniqueEntityID } from '@/core/entities/unique-entity-id';
import { Optional } from '@/core/types/optional';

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
}

export class Category extends Entity<CategoryProps> {
  set name(value) {
    this.touch();
    this.props.name = value;
  }

  get name() {
    return this.props.name;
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

  get sequence() {
    return this.props.sequence;
  }

  set sequence(value) {
    this.touch();
    this.props.sequence = value;
  }

  get parentId() {
    return this.props.parentId;
  }

  set parentId(value) {
    this.touch();
    this.props.parentId = value;
  }

  get imageId() {
    return this.props.imageId;
  }

  set imageId(value) {
    this.touch();
    this.props.imageId = value;
  }

  get selectedImageId() {
    return this.props.selectedImageId;
  }

  set selectedImageId(value) {
    this.touch();
    this.props.selectedImageId = value;
  }

  get description() {
    return this.props.description;
  }

  set description(value) {
    this.touch();
    this.props.description = value;
  }

  private touch() {
    this.props.updatedAt = new Date();
  }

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
      },
      id,
    );

    return category;
  }
}
