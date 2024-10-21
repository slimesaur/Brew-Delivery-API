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
        foodyToken: raw.foody_token || undefined,
        foodyWebhook: raw.foody_webhook || undefined,
      },
      new UniqueEntityID(raw.id),
    );
  }

  static toPrisma(company: Company): Prisma.CompanyUncheckedCreateInput {
    return {
      id: company.id.toString(),
      name: company.get('name'),
      phone: company.get('phone'),
      email: company.get('email'),
      cnpj: company.get('cnpj'),
      address: company.get('address'),
      city: company.get('city'),
      country: company.get('country'),
      latitude: company.get('latitude'),
      longitude: company.get('longitude'),
      postal_code: company.get('postalCode'),
      state: company.get('state'),
      foody_token: company.get('foodyToken'),
      foody_webhook: company.get('foodyWebhook'),
      created_at: company.get('createdAt'),
      updated_at: company.get('updatedAt') || undefined,
    };
  }
}
