import { Company } from '@/domain/enterprise/entities/company';
import { hideToken } from '@/utils/hide-token';

class Presenter {
  static serialize(company: Company) {
    return {
      id: company.id.toString(),
      name: company.get('name'),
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
      foody_token: hideToken(company.get('foodyToken')),
      foody_webhook: hideToken(company.get('foodyWebhook')),
      ifood_id: company.get('ifoodId'),
      ifood_use_delivery: company.get('ifoodUseDelivery'),
      updated_at: company.get('updatedAt') || undefined,
      deleted_at: company.get('deletedAt') || undefined,
      is_open: company.get('isOpen'),
    };
  }
}

export const CompanyPresenter = { Presenter, Model: Company };
