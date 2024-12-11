import { Entity } from '@/core/entities/entity';
import { UniqueEntityID } from '@/core/entities/unique-entity-id';
import { Optional } from '@/core/types/optional';

export interface MetadataProps {
  code: string;
  provider: string;
  meta: Record<string, any>;
  expiresAt?: Date;
  companyId?: null | UniqueEntityID;
  createdAt: Date;
}

export class Metadata extends Entity<MetadataProps> {
  static create(
    props: Optional<MetadataProps, 'createdAt'>,
    id?: UniqueEntityID,
  ): Metadata {
    const metadata = new Metadata(
      {
        ...props,
        createdAt: props.createdAt ?? new Date(),
      },
      id,
    );

    return metadata;
  }
}
