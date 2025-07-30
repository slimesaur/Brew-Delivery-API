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
      last_purchase_date: user.get('lastPurchaseDate'),
      total_purchases: user.get('totalPurchases')?.float,
      total_orders: user.get('totalOrders') || 0,
      average_ticket: user.get('averageTicket')?.float,
    };
  }
}

export const UserPresenter = { Presenter, Model: User };
