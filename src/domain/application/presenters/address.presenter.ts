import { Address } from '@/domain/enterprise/entities/address';

class Presenter {
  static serialize(address: Address) {
    return {
      id: address.id.toString(),
      name: address.get('name'),
      address: address.get('address'),
      address_num: address.get('addressNumber'),
      neighborhood: address.get('neighborhood'),
      city: address.get('city'),
      state: address.get('state'),
      country: address.get('country'),
      postal_code: address.get('postalCode'),
      complement: address.get('complement'),
      instructions: address.get('instructions'),
      latitude: address.get('latitude'),
      longitude: address.get('longitude'),
      user_id: address.get('userId')?.toString(),
      created_at: address.get('createdAt'),
      updated_at: address.get('updatedAt'),
    };
  }
}

export const AddressPresenter = { Presenter, Model: Address };
