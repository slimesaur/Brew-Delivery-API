import { Entity } from '@/core/entities/entity';
import { UniqueEntityID } from '@/core/entities/unique-entity-id';
import { Optional } from '@/core/types/optional';

export interface BannerProps {
  name: string;
  sequence: number;
  attachmentId?: UniqueEntityID | null;
  attachmentUrl?: string | null;
  categoryId?: UniqueEntityID | null;
  subCategoryId?: UniqueEntityID | null;
  createdAt: Date;
  updatedAt?: Date;
  deletedAt?: Date | null;
}

export class Banner extends Entity<BannerProps> {
  public toggle() {
    this.props.deletedAt = this.props.deletedAt ? null : new Date();
    this.touch();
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
