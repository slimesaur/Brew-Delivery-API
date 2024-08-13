import { Entity } from '@/core/entities/entity';
import { UniqueEntityID } from '@/core/entities/unique-entity-id';
import { Optional } from '@/core/types/optional';

export interface BanProps {
  type: 'EMAIL' | 'PHONE' | 'DOCUMENT';
  value: string;
  createdBy: UniqueEntityID;
  createdAt: Date;
}

export class Ban extends Entity<BanProps> {
  get type() {
    return this.props.type;
  }

  get value() {
    return this.props.value;
  }

  get createdBy() {
    return this.props.createdBy;
  }

  get createdAt() {
    return this.props.createdAt;
  }

  static create(
    props: Optional<BanProps, 'createdAt'>,
    id?: UniqueEntityID,
  ): Ban {
    const ban = new Ban(
      {
        ...props,
        createdAt: props.createdAt ?? new Date(),
      },
      id,
    );

    return ban;
  }
}
