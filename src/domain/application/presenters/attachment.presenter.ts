import { Attachment } from '@/domain/enterprise/entities';

class Presenter {
  static serialize(attachment: Attachment) {
    return {
      id: attachment.id.toString(),
      title: attachment.get('title'),
      url: attachment.get('url'),
      created_at: attachment.get('createdAt'),
    };
  }
}

export const AttachmentPresenter = { Presenter, Model: Attachment };
