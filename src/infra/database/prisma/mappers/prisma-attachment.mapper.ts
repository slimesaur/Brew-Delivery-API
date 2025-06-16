import { UniqueEntityID } from '@/core/entities/unique-entity-id';
import { Attachment, AttachmentProps } from '@/domain/enterprise/entities';
import { Attachment as PrismaAttachment, Prisma } from '@prisma/client';

import { FieldMapping, Mapper } from './mapper';

export class PrismaAttachmentMapper extends Mapper<
  Attachment,
  PrismaAttachment,
  Prisma.AttachmentUncheckedCreateInput
> {
  protected fieldMappings: FieldMapping[] = [
    { domainKey: 'title', prismaKey: 'title' },
    { domainKey: 'url', prismaKey: 'url' },
    { domainKey: 'createdAt', prismaKey: 'created_at' },
  ];

  toDomain(raw: PrismaAttachment): Attachment {
    const props = {} as AttachmentProps;

    for (const field of this.fieldMappings) {
      props[field.domainKey] = this.parseField(raw, field);
    }

    return Attachment.create(props, new UniqueEntityID(raw.id));
  }
}
