import { User } from '@/domain/enterprise/entities/user';

export class UserPresenter {
  static toHTTP(user: User) {
    return {
      id: user.id.toString(),
      name: user.get('name'),
      email: user.get('email'),
      phone: user.get('phone'),
      document: user.get('document'),
      isAdmin: user.get('isAdmin'),
      companyId: user.get('companyId'),
      createdAt: user.get('createdAt'),
      updatedAt: user.get('updatedAt'),
    };
  }
}
