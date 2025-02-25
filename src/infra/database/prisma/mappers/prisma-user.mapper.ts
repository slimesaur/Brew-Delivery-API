import { UniqueEntityID } from '@/core/entities/unique-entity-id';
import { User } from '@/domain/enterprise/entities/user';
import { resolveValue } from '@/utils/resolve-value';
import { User as PrismaUser, Prisma } from '@prisma/client';

export class PrismaUserMapper {
  static toDomain(raw: PrismaUser): User {
    return User.create(
      {
        name: raw.name,
        email: raw.email,
        password: raw.password,
        document: raw.document,
        phone: raw.phone,
        companyId: resolveValue(
          raw.company_id,
          null,
          (value) => new UniqueEntityID(value),
        ),
        isAdmin: raw.is_admin,
        isEmployee: raw.is_employee,
        createdAt: raw.created_at,
        updatedAt: raw.updated_at,
        isBlocked: raw.is_blocked,
        lastPurchaseDate: raw.last_purchase_date,
        totalPurchases: raw.total_purchases,
      },
      new UniqueEntityID(raw.id),
    );
  }

  static toPrisma(user: User): Prisma.UserUncheckedCreateInput {
    return {
      id: user.id.toString(),
      name: user.get('name'),
      email: user.get('email'),
      password: user.get('password'),
      document: user.get('document')?.replace(/\D/g, ''),
      phone: user.get('phone'),
      company_id: user.get('companyId')?.toString() || null,
      is_admin: user.get('isAdmin'),
      is_employee: user.get('isEmployee'),
      created_at: user.get('createdAt'),
      updated_at: user.get('updatedAt') || undefined,
      is_blocked: user.get('isBlocked'),
      last_purchase_date: user.get('lastPurchaseDate'),
      total_purchases: user.get('totalPurchases'),
    };
  }
}
