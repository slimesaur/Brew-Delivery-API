import { UniqueEntityID } from '@/core/entities/unique-entity-id';
import { Attachment } from '@/domain/enterprise/entities';
import { Attachment as PrismaAttachment, Prisma } from '@prisma/client';

export class PrismaAttachmentMapper {
  static toDomain(raw: PrismaAttachment): Attachment {
    return Attachment.create(
      {
        title: raw.title,
        url: raw.url,
        createdAt: raw.created_at,
      },
      new UniqueEntityID(raw.id),
    );
  }

  static toPrisma(
    attachment: Attachment,
  ): Prisma.AttachmentUncheckedCreateInput {
    return {
      id: attachment.id.toString(),
      title: attachment.get('title'),
      url: attachment.get('url'),
      created_at: attachment.get('createdAt'),
    };
  }
}
