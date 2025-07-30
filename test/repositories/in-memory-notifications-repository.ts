import { UniqueEntityID } from '@/core/entities/unique-entity-id';
import { NotificationsRepository } from '@/domain/application/repositories/notifications-repository';
import { Notification } from '@/domain/enterprise/entities/notification';

export class InMemoryNotificationsRepository
  implements NotificationsRepository
{
  public items: Notification[] = [];

  async findById(id: string) {
    const notification = this.items.find((item) => item.id.toString() === id);

    if (!notification) {
      return null;
    }

    return notification;
  }

  async create(notification: Notification) {
    this.items.push(notification);
  }

  async save(notification: Notification) {
    const itemIndex = this.items.findIndex(
      (item) => item.id === notification.id,
    );

    this.items[itemIndex] = notification;
  }

  async updateUserReferences(
    oldUserId: string,
    newUserId: string,
  ): Promise<void> {
    this.items = this.items.map((notification) => {
      if (notification.props.recipientId.toString() === oldUserId) {
        notification.update({ recipientId: new UniqueEntityID(newUserId) });
      }
      return notification;
    });
  }
}
