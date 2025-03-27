import { Notification } from '@/domain/enterprise/entities/notification';

class Presenter {
  static serialize(notification: Notification) {
    return {
      id: notification.id.toString(),
      recipient_id: notification.get('recipientId').toString(),
      title: notification.get('title'),
      content: notification.get('content'),
      read_at: notification.get('readAt'),
      created_at: notification.get('createdAt'),
    };
  }
}

export const NotificationPresenter = { Presenter, Model: Notification };
