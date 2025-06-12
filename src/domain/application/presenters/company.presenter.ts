import { Company } from '@/domain/enterprise/entities/company';

class Presenter {
  static serialize(company: Company) {
    return {
      id: company.id.toString(),
      name: company.get('name'),
      showt_name: company.get('shortName'),
      phone: company.get('phone'),
      email: company.get('email'),
      cnpj: company.get('cnpj'),
      address: company.get('address'),
      address_number: company.get('addressNumber'),
      neighborhood: company.get('neighborhood'),
      city: company.get('city'),
      country: company.get('country'),
      latitude: company.get('latitude'),
      longitude: company.get('longitude'),
      tax: company.get('tax').float,
      postal_code: company.get('postalCode'),
      state: company.get('state'),
      created_at: company.get('createdAt'),
      ifood_id: company.get('ifoodId'),
      ifood_use_delivery: company.get('ifoodUseDelivery'),
      updated_at: company.get('updatedAt') || undefined,
      deleted_at: company.get('deletedAt') || undefined,
      is_open: company.get('isOpen'),
    };
  }
}

export const CompanyPresenter = { Presenter, Model: Company };
