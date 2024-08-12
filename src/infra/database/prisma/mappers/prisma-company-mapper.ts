import { Company as PrismaCompany, Prisma } from '@prisma/client';
import { UniqueEntityID } from '@/core/entities/unique-entity-id';
import { Company } from '@/domain/enterprise/entities/company';

export class PrismaCompanyMapper {
  static toDomain(raw: PrismaCompany): Company {
    return Company.create(
      {
        name: raw.name,
        phone: raw.phone,
        email: raw.email,
        cnpj: raw.cnpj,
        address: raw.address,
        city: raw.city,
        country: raw.country,
        latitude: Number(raw.latitude),
        longitude: Number(raw.longitude),
        postalCode: raw.postal_code,
        state: raw.state,
        createdAt: raw.created_at,
        updatedAt: raw.updated_at || undefined,
      },
      new UniqueEntityID(raw.id),
    );
  }

  static toPrisma(company: Company): Prisma.CompanyUncheckedCreateInput {
    return {
      id: company.id.toString(),
      name: company.name,
      phone: company.phone,
      email: company.email,
      cnpj: company.cnpj,
      address: company.address,
      city: company.city,
      country: company.country,
      latitude: company.latitude,
      longitude: company.longitude,
      postal_code: company.postalCode,
      state: company.state,
      created_at: company.createdAt,
      updated_at: company.updatedAt || undefined,
    };
  }
}
