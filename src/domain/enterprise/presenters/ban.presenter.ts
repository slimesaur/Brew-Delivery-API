import { Ban } from '@/domain/enterprise/entities';

class Presenter {
  static serialize(ban: Ban) {
    return {
      id: ban.id.toString(),
      created_by: ban.get('createdBy').toString(),
      type: ban.get('type'),
      value: ban.get('value'),
      created_at: ban.get('createdAt'),
    };
  }
}

export const BanPresenter = { Presenter, Model: Ban };
