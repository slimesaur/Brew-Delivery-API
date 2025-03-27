import { User } from '@/domain/enterprise/entities/user';

class Presenter {
  static serialize(user: User) {
    return {
      id: user.id.toString(),
      name: user.get('name'),
      email: user.get('email'),
      document: user.get('document'),
      phone: user.get('phone'),
      company_id: user.get('companyId')?.toString(),
      is_admin: user.get('isAdmin'),
      is_employee: user.get('isEmployee'),
      created_at: user.get('createdAt'),
      updated_at: user.get('updatedAt'),
      is_blocked: user.get('isBlocked'),
    };
  }
}

export const UserPresenter = { Presenter, Model: User };
