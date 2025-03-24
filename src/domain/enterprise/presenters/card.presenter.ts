import { Card } from '@/domain/enterprise/entities';

class Presenter {
  static serialize(card: Card) {
    return {
      id: card.id.toString(),
      name: card.get('name'),
      card_id: card.get('cardId').toString(),
      gateway: card.get('gateway'),
      last4: card.get('lastFourDigits'),
      user_id: card.get('userId').toString(),
      metadata: card.get('metadata'),
      created_at: card.get('createdAt'),
      deleted_at: card.get('deletedAt'),
    };
  }
}

export const CardPresenter = { Presenter, Model: Card };
