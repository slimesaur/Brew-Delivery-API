import { Entity } from '@/core/entities/entity';
import { UniqueEntityID } from '@/core/entities/unique-entity-id';
import { Optional } from '@/core/types/optional';

export interface BrandProps {
  name: string;
  createdAt: Date;
  updatedAt?: Date;
  deletedAt?: Date | null;
  attachmentId: UniqueEntityID;
}

export class Brand extends Entity<BrandProps> {
  get name() {
    return this.props.name;
  }

  get createdAt() {
    return this.props.createdAt;
  }

  get updatedAt() {
    return this.props.updatedAt;
  }

  get attachmentId() {
    return this.props.attachmentId;
  }

  static create(
    props: Optional<BrandProps, 'createdAt'>,
    id?: UniqueEntityID,
  ): Brand {
    const brand = new Brand(
      {
        ...props,
        createdAt: props.createdAt ?? new Date(),
      },
      id,
    );

    return brand;
  }
}
