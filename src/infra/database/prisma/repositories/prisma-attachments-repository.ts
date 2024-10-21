import { AttachmentsRepository } from '@/domain/application/repositories/attachments-repository';
import { Attachment } from '@/domain/enterprise/entities/attachment';
import { Injectable } from '@nestjs/common';

import { PrismaAttachmentMapper } from '../mappers/prisma-attachment-mapper';
import { PrismaService } from '../prisma.service';

@Injectable()
export class PrismaAttachmentsRepository implements AttachmentsRepository {
  constructor(private prisma: PrismaService) {}

  async create(attachment: Attachment): Promise<void> {
    const data = PrismaAttachmentMapper.toPrisma(attachment);

    await this.prisma.attachment.create({
      data,
    });
  }

  async findById(id: string): Promise<Attachment | null> {
    const attachment = await this.prisma.attachment.findUnique({
      where: {
        id,
      },
    });

    if (!attachment) {
      return null;
    }

    return attachment ? PrismaAttachmentMapper.toDomain(attachment) : null;
  }

  async delete(id: string): Promise<void> {
    await this.prisma.attachment.delete({
      where: {
        id,
      },
    });
  }

  async save(attachment: Attachment): Promise<void> {
    const data = PrismaAttachmentMapper.toPrisma(attachment);

    await this.prisma.attachment.update({
      where: {
        id: attachment.id.toValue(),
      },
      data,
    });
  }
}
