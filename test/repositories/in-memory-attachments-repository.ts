import { AttachmentsRepository } from '@/domain/application/repositories/attachments-repository';
import { Attachment } from '@/domain/enterprise/entities/attachment';

export class InMemoryAttachmentsRepository implements AttachmentsRepository {
  public items: Attachment[] = [];

  async create(attachment: Attachment) {
    this.items.push(attachment);
  }

  async findById(id: string): Promise<Attachment | null> {
    return this.items.find((item) => item.id.toValue() === id) || null;
  }

  async delete(id: string) {
    this.items = this.items.filter((item) => item.id.toValue() !== id);
  }

  async save(attachment: Attachment) {
    this.items = this.items.map((item) =>
      item.id.toValue() === attachment.id.toValue() ? attachment : item,
    );
  }
}
