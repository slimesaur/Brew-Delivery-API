import { AttachmentsRepository } from '@/domain/application/repositories/attachments-repository';
import { Attachment } from '@/domain/enterprise/entities/attachment';

export class InMemoryAttachmentsRepository implements AttachmentsRepository {
  public items: Attachment[] = [];

  async create(attachment: Attachment) {
    this.items.push(attachment);
  }
}
