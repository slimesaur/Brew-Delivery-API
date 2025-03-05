import { Either, left, right } from '@/core/either';
import { Amount } from '@/core/entities/amount';
import { UniqueEntityID } from '@/core/entities/unique-entity-id';
import { BadError, ResourceNotFoundError } from '@/core/errors';
import { Order, ProductDetails, User } from '@/domain/enterprise/entities';
import { Injectable } from '@nestjs/common';

import {
  OrdersRepository,
  ProductProductsRepository,
  UsersRepository,
} from '../../repositories';
import { CouponsRepository } from '../../repositories/coupons-repository';

interface ApplyDiscountRequest {
  order: Order;
}

type ApplyDiscountResponse = Either<
  ResourceNotFoundError | BadError,
  {
    order: Order;
  }
>;

@Injectable()
export class ApplyDiscount {
  constructor(
    private usersRepository: UsersRepository,
    private couponRepositories: CouponsRepository,
    private productsRepository: ProductProductsRepository,
    private ordersRepository: OrdersRepository,
  ) {}

  async execute({
    order,
  }: ApplyDiscountRequest): Promise<ApplyDiscountResponse> {
    const listLines = order.get('lines');

    const lines = listLines.getItems();

    const { data: products } = await this.productsRepository.findMany({
      limit: lines.length,
      company: order.get('companyId').toString(),
      filter: {
        id: lines.map((l) => l.id.toString()),
      },
      page: 0,
    });

    const coupons = order.get('coupons').getItems();

    const { data } = await this.couponRepositories.findMany({
      limit: coupons.length,
      page: 0,
      company: order.get('companyId').toString(),
      filter: {
        id: coupons.map((c) => c.id.toString()),
      },
    });

    const userId = order.get('clientId')?.toString();
    let user: User | null = null;

    if (userId) user = await this.usersRepository.findById(userId);

    for await (const coupon of coupons) {
      const find = data.find((c) => c.couponId.equals(coupon.get('couponId')));

      if (!find || find.deletedAt || !find.active)
        return left(
          new BadError('Cupom desativado! Por favor tente outro cupom'),
        );

      if (find.isSingleUse) {
        const result = await this.ordersRepository.findMany({
          limit: 2,
          page: 0,
          filter: { coupon: find.couponId.toString() },
        });

        if (result.total) {
          return left(new BadError('Cupom já utilizado pelo usuário!'));
        }
      }

      if (find.limitOfUses < find.totalOfUsed) {
        return left(new BadError('Cupom esgotado!'));
      }

      if (find.minimumOrders) {
        if (user === null || typeof user === 'undefined')
          return left(
            new BadError('Necessário vincular sua conta para usar o cupom!'),
          );

        if (user!.get('totalPurchases') < find.minimumOrders) {
          return left(
            new BadError(
              'Necessário ter atingido ' + find.minimumOrders + ' pedidos',
            ),
          );
        }
      }

      const subtotal = order.get('subtotal');

      if (find.minimumOrderValue.float > subtotal.float) {
        return left(
          new BadError(
            'Necessário gastar ' +
              find.minimumOrderValue.formatted +
              ' no carrinho',
          ),
        );
      }

      if (
        find.users?.length &&
        !find.users.find((a) => a.id.equals(user?.id))
      ) {
        return left(new BadError('Cupom não disponivel para esse usuário!'));
      }

      const today = new Date();

      if (find.expiresAt >= today)
        return left(
          new BadError('Cupom expirado! Por favor tente outro cupom'),
        );

      const productsAvailables: UniqueEntityID[] = [];

      if (find.categories?.length) {
        const result = await this.productsRepository.findMany({
          limit: 999,
          page: 0,
          company: order.get('companyId').toString(),
          filter: {
            category_id: find.categories.map((c) => c.id.toString()),
          },
        });

        productsAvailables.push(
          ...result.data.map((p) => p.get('productTemplateId')),
        );
      }

      if (find.products?.length) {
        productsAvailables.push(...find.products.map((p) => p.id));
      }

      const includes = products.filter((p) =>
        productsAvailables.find((id) => p.get('id').equals(id)),
      );

      if (!includes.length) {
        return left(new BadError('Sem produtos válidos para esse cupom'));
      }

      if (find.type === 'FREE_SHIPPING') {
        const value = new Amount(order.get('deliveryFee'));

        if (find.maxDiscount?.float && value.float > find.maxDiscount.float) {
          value.set(find.maxDiscount);
        }

        coupon.update({
          total: new Amount(value),
          type: coupon.get('type'),
        });
      } else if (
        find.type === 'PERCENT_SHIPPING' ||
        find.type === 'FIXED_SHIPPING'
      ) {
        let percentageValue = find.percentageValue;

        if (find.type === 'FIXED_SHIPPING') {
          const fee = new Amount(order.get('deliveryFee'));

          const value = new Amount(find.fixedValue);

          if (fee.float < value.float) value.set(fee);

          percentageValue = value.mul(100).div(fee.float).float;
        }

        const discount = new Amount(order.get('deliveryFee')).discount(
          percentageValue,
        );

        if (
          find.maxDiscount?.float &&
          discount.float > find.maxDiscount.float
        ) {
          discount.set(find.maxDiscount);
        }

        coupon.update({
          total: new Amount(discount),
          type: coupon.get('type'),
        });
      } else {
        const linesToDiscount = lines.filter((l) =>
          productsAvailables.find((id) => l.get('productId')?.equals(id)),
        );

        const sum = linesToDiscount.reduce(
          (acc, cur) => acc.add(cur.get('subtotal')),
          new Amount(),
        );

        let percentage = 0;

        if (find.type === 'PERCENTAGE') {
          percentage = find.percentageValue;
        } else {
          const value = new Amount(find.fixedValue);

          if (sum.float < value.float) value.set(sum);

          percentage = value.mul(100).div(sum.float).float;
        }

        const discount = new Amount(sum).discount(percentage);

        if (
          find.maxDiscount?.float &&
          discount.float > find.maxDiscount.float
        ) {
          discount.set(find.maxDiscount);
          percentage = sum.percentage(discount).float;
        }

        const totalDiscount = new Amount();

        linesToDiscount.map((l) => {
          const value = new Amount(l.get('subtotal'));

          const total = new Amount(value).discount(percentage);

          const discountValue = value.sub(discount);

          totalDiscount.add(discountValue);

          l.update({
            total: total,
            discount: discountValue,
            percentageDiscount: percentage,
            fixedDiscount: discountValue,
          });
        });

        coupon.update({
          total: new Amount(totalDiscount),
          type: coupon.get('type'),
        });
      }
    }

    const discount = coupons.reduce(
      (acc, cur) => acc.add(cur.get('total')),
      new Amount(),
    );
    const total = new Amount(order.get('subtotal')).add(
      order.get('deliveryFee'),
    );

    if (discount > total) discount.set(total);

    order.update({ discount, total: total.sub(discount) });

    return right({ order });
  }
}
