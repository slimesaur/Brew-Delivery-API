import { Entity } from '@/core/entities/entity';
import { UniqueEntityID } from '@/core/entities/unique-entity-id';
import { Optional } from '@/core/types/optional';

export interface BannerProps {
  name: string;
  sequence: number;
  attachmentId?: UniqueEntityID | null;
  categoryId?: UniqueEntityID | null;
  subCategoryId?: UniqueEntityID | null;
  createdAt: Date;
}

export class Banner extends Entity<BannerProps> {
  get name() {
    return this.props.name;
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

  get createdAt() {
    return this.props.createdAt;
  }

  get sequence() {
    return this.props.sequence;
  }

  static create(
    props: Optional<BannerProps, 'createdAt'>,
    id?: UniqueEntityID,
  ): Banner {
    const banner = new Banner(
      {
        ...props,
        createdAt: props.createdAt ?? new Date(),
      },
      id,
    );

    return banner;
  }
}
