import { Either, left, right } from '@/core/either';
import { Amount } from '@/core/entities/amount';
import { BadError, ResourceNotFoundError } from '@/core/errors';
import { Order, User } from '@/domain/enterprise/entities';
import { Injectable } from '@nestjs/common';

import { ProductProductsRepository } from '../../repositories';
import { FreightQuotationRequestUseCase } from './freight-quotation-request';

interface VerifyOrderValuesRequest {
  order: Order;
  user?: User;
  useCustomDeliveryFee?: boolean | null;
  isQuotation?: boolean;
}

type VerifyOrderValuesResponse = Either<
  ResourceNotFoundError | BadError,
  {
    order: Order;
  }
>;

@Injectable()
export class VerifyOrderValues {
  constructor(
    private productsRepository: ProductProductsRepository,
    private freightQuotationRequest: FreightQuotationRequestUseCase,
  ) {}

  async execute({
    order,
    user,
    useCustomDeliveryFee,
    isQuotation = false,
  }: VerifyOrderValuesRequest): Promise<VerifyOrderValuesResponse> {
    const listLines = order.get('lines');

    const lines = listLines.getItems();

    const { data: products } = await this.productsRepository.findMany({
      limit: lines.length,
      company: order.get('companyId').toString(),
      filter: {
        id: lines
          .map((l) => l.get('productId')?.toString())
          .filter(Boolean) as string[],
      },
      page: 0,
    });

    const hasErrors = lines
      .map((line) => {
        const product = products.find((p) =>
          line.get('productId')?.equals(p.get('productTemplateId')),
        );

        if (!product) {
          return new BadError(
            'Produto desativado! Por favor remova do carrinho o ' +
              line.get('name'),
            {
              code: 'PRODUCT_NOT_FOUND',
              lineId: line.id.toString(),
              productName: line.get('name'),
            },
          );
        }

        if (!product.get('active') || product.get('deletedAt')) {
          return new BadError(
            'Produto desativado! Por favor remova do carrinho o ' +
              product.get('name'),
            {
              code: 'PRODUCT_DEACTIVATED',
              productId: product.get('productTemplateId').toString(),
              productName: product.get('name'),
            },
          );
        }

        const currentUnitPrice = line.get('unitPrice');
        const systemUnitPrice =
          product.get('price') ||
          product.get('standardPrice') ||
          line.get('unitPrice');
        const shouldUseSystemPrice =
          !user?.isEmployee ||
          (user?.isEmployee && currentUnitPrice.float === 0);

        line.update({
          productId: product.get('productTemplateId'),
          sku: product.get('sku') || '',
          name: product.get('name'),
          unitPrice: shouldUseSystemPrice ? systemUnitPrice : currentUnitPrice,
        });

        return null;
      })
      .filter(Boolean) as BadError[];

    if (hasErrors.length) return left(hasErrors[0]);

    let fee: Amount;

    const deliveryType = order.get('deliveryType');
    const isNonDeliveryOrder =
      deliveryType === 'TAKEOUT' ||
      deliveryType === 'DINE_IN' ||
      deliveryType === 'INDOOR';

    if (isNonDeliveryOrder) {
      fee = new Amount({ amount: 0 });
    } else if (user?.isEmployee && useCustomDeliveryFee) {
      fee = new Amount(order.get('deliveryFee')).abs();
    } else {
      const freight = await this.freightQuotationRequest.execute({
        companyId: order.get('companyId').toString(),
        latitude: order.get('latitude'),
        longitude: order.get('longitude'),
        deliveryAddress: order.get('deliveryAddress'),
        deliveryNumber: order.get('deliveryNumber'),
        deliveryNeighborhood: order.get('deliveryNeighborhood'),
        deliveryCity: order.get('deliveryCity'),
        deliveryState: order.get('deliveryState'),
        deliveryCountry: order.get('deliveryCountry'),
        deliveryPostalCode: order.get('deliveryPostalCode'),
        deliveryComplement: order.get('deliveryComplement'),
        deliveryInstructions: order.get('deliveryInstructions'),
      });

      if (freight.isLeft()) return freight;

      fee = new Amount(freight.value.order.get('deliveryFee'));

      if (fee.float < 0 && order.get('longitude') && order.get('latitude'))
        return left(
          new BadError('Localização fora do raio de entrega', {
            code: 'OUT_OF_DELIVERY_RANGE',
            latitude: order.get('latitude'),
            longitude: order.get('longitude'),
          }),
        );
    }

    const subtotal = listLines
      .getItems()
      .map((line) => {
        const subtotal = new Amount(line.get('unitPrice')).mul(
          line.get('quantity'),
        );

        line.update({
          subtotal,
          total: subtotal,
          fixedDiscount: new Amount(),
          percentageDiscount: 0,
          discount: new Amount(),
        });

        return subtotal;
      })
      .reduce((acc, cur) => acc.add(cur), new Amount());

    order.update({
      deliveryFee: new Amount(fee),
      subtotal: new Amount(subtotal),
      total: new Amount(subtotal).add(fee),
    });

    return right({ order });
  }
}
