import { Amount } from '@/core/entities/amount';
import { UniqueEntityID } from '@/core/entities/unique-entity-id';
import { Company } from '@/domain/enterprise/entities/company';
import { Company as PrismaCompany, Prisma } from '@prisma/client';

export class PrismaCompanyMapper {
  static toDomain(raw: PrismaCompany): Company {
    return Company.create(
      {
        name: raw.name,
        phone: raw.phone,
        email: raw.email,
        cnpj: raw.cnpj,
        address: raw.address,
        addressNumber: raw.address_num,
        neighborhood: raw.neighborhood,
        city: raw.city,
        country: raw.country,
        latitude: Number(raw.latitude),
        longitude: Number(raw.longitude),
        tax: new Amount({ amount: raw.tax, isInteger: true }),
        postalCode: raw.postal_code,
        state: raw.state,
        createdAt: raw.created_at,
        updatedAt: raw.updated_at || undefined,
        foodyToken: raw.foody_token || undefined,
        foodyWebhook: raw.foody_webhook || undefined,
        deletedAt: raw.deleted_at || undefined,
        isOpen: raw.is_open,
        ifoodId: raw.ifood_id || undefined,
        ifoodUseDelivery: raw.ifood_use_delivery || false,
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
      cnpj: company.get('cnpj')?.replace(/\D/g, ''),
      address: company.get('address'),
      address_num: company.get('addressNumber'),
      neighborhood: company.get('neighborhood'),
      city: company.get('city'),
      country: company.get('country'),
      latitude: company.get('latitude'),
      longitude: company.get('longitude'),
      tax: company.get('tax').integer,
      postal_code: company.get('postalCode'),
      state: company.get('state'),
      foody_token: company.get('foodyToken'),
      foody_webhook: company.get('foodyWebhook'),
      created_at: company.get('createdAt'),
      updated_at: company.get('updatedAt') || undefined,
      deleted_at: company.get('deletedAt'),
      is_open: company.get('isOpen'),
      ifood_id: company.get('ifoodId'),
      ifood_use_delivery: company.get('ifoodUseDelivery'),
    };
  }
}
