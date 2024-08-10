import { User as PrismaUser, Prisma } from '@prisma/client';
import { UniqueEntityID } from '@/core/entities/unique-entity-id';
import { User } from '@/domain/enterprise/entities/user';

export class PrismaUserMapper {
  static toDomain(raw: PrismaUser): User {
    return User.create(
      {
        name: raw.name,
        email: raw.email,
        password: raw.password,
        document: raw.document,
        phone: raw.phone,
        companyId: raw.company_id ? new UniqueEntityID(raw.company_id) : null,
        isAdmin: raw.is_admin,
        isEmployee: raw.is_employee,
        createdAt: raw.created_at,
        updatedAt: raw.updated_at,
      },
      new UniqueEntityID(raw.id),
    );
  }

  static toPrisma(user: User): Prisma.UserUncheckedCreateInput {
    return {
      id: user.id.toString(),
      name: user.name,
      email: user.email,
      password: user.password,
      document: user.document,
      phone: user.phone,
      company_id: user.companyId?.toString(),
      is_admin: user.isAdmin,
      is_employee: user.isEmployee,
      created_at: user.createdAt,
      updated_at: user.updatedAt || undefined,
    };
  }
}
