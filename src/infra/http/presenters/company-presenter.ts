import { Company } from '@/domain/enterprise/entities/company';

export class Presenter {
  static toHTTP(company: Company) {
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
      created_at: company.get('createdAt'),
      updated_at: company.get('updatedAt') || undefined,
    };
  }
}

export { Company as Model };
