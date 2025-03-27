import { Freight } from '@/domain/enterprise/entities';

class Presenter {
  static serialize(freight: Freight) {
    return {
      id: freight.id.toString(),
      company_id: freight.get('companyId')?.toString(),
      company_name: freight.get('companyName'),
      base_value: freight.get('baseValue').float,
      per_km_value: freight.get('perKmValue').float,
      max_distance: freight.get('maxDistance'),
      other_values: Presenter.decodeOtherValues(freight),
      created_at: freight.get('createdAt'),
      updated_at: freight.get('updatedAt'),
    };
  }

  static decodeOtherValues(freight: Freight) {
    const otherValues = freight.get('otherValues');

    if (!otherValues) return {};

    return Object.keys(otherValues).reduce((acc, key) => {
      return {
        ...acc,
        [key]: otherValues[key].float,
      };
    }, {});
  }
}

export const FreightPresenter = { Presenter, Model: Freight };
