import { Entity } from '@/core/entities/entity';
import { UniqueEntityID } from '@/core/entities/unique-entity-id';
import { Optional } from '@/core/types/optional';

export interface AttachmentProps {
  title: string;
  url: string;
  createdAt: Date;
}

export class Attachment extends Entity<AttachmentProps> {
  static generateUniqueUrl(): string {
    const date = new Date();

    const year = date.getFullYear();
    const month = date.getMonth();
    const day = date.getDate();

    const id = new UniqueEntityID();

    return `${year}-${month}-${day}-${id.toString()}`;
  }

  static create(
    props: Optional<AttachmentProps, 'createdAt'>,
    id?: UniqueEntityID,
  ): Attachment {
    const attachment = new Attachment(
      {
        ...props,
        createdAt: props.createdAt ?? new Date(),
      },
      id,
    );

    return attachment;
  }
}
