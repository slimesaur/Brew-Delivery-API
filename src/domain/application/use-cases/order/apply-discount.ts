import { Either, left, right } from '@/core/either';
import { Amount } from '@/core/entities/amount';
import { UniqueEntityID } from '@/core/entities/unique-entity-id';
import { BadError, ResourceNotFoundError } from '@/core/errors';
import { Order } from '@/domain/enterprise/entities';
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
  { order: Order }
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
    const lines = order.get('lines')?.getItems() ?? [];
    const coupons = order.get('coupons')?.getItems() ?? [];

    const { data: products } = await this.productsRepository.findMany({
      limit: lines.length,
      company: order.get('companyId')?.toString(),
      filter: {
        id: lines
          .map((l) => l.get('productId')?.toString())
          .filter(Boolean) as string[],
      },
      page: 0,
    });

    const { data: couponsData } = await this.couponRepositories.findMany({
      limit: coupons.length,
      page: 0,
      filter: {
        id: coupons
          .map((c) => c.get('couponId')?.toString())
          .filter(Boolean) as string[],
        companyId: order.get('companyId')?.toString(),
      },
    });

    const userId = order.get('clientId')?.toString();
    const user = userId ? await this.usersRepository.findById(userId) : null;

    for (const coupon of coupons) {
      const foundCoupon = couponsData.find((c) =>
        c.couponId.equals(coupon.get('couponId')),
      );

      if (!foundCoupon || foundCoupon.deletedAt || !foundCoupon.active) {
        return left(
          new BadError('Cupom desativado! Por favor tente outro cupom'),
        );
      }

      if (
        foundCoupon.companyId &&
        !foundCoupon.companyId.equals(order.get('companyId'))
      ) {
        return left(new BadError('Cupom não disponível para essa empresa!'));
      }

      // Verificação de uso único
      if (foundCoupon.isSingleUse) {
        const existingOrders = await this.ordersRepository.findMany({
          limit: 2,
          page: 0,
          filter: {
            coupon: foundCoupon.couponId.toString(),
            clientId: order.get('clientId')?.toString(),
          },
        });

        if (existingOrders.total) {
          return left(new BadError('Cupom já utilizado pelo usuário!'));
        }
      }

      // Limite de uso do cupom
      if (foundCoupon.limitOfUses <= foundCoupon.totalOfUsed) {
        return left(new BadError('Cupom esgotado!'));
      }

      // Requisitos de pedidos mínimos do usuário
      if (foundCoupon.minimumOrders) {
        const totalOrders = user?.props?.totalOrders || 0;
        if (totalOrders < foundCoupon.minimumOrders) {
          return left(
            new BadError(
              `Necessário ter atingido ${foundCoupon.minimumOrders} pedidos`,
            ),
          );
        }
      }

      // Verificação de valor mínimo do pedido
      const subtotal = order.get('subtotal');
      if (foundCoupon.minimumOrderValue.float > subtotal.float) {
        return left(
          new BadError(
            `Necessário gastar ${foundCoupon.minimumOrderValue.formatted} no carrinho`,
          ),
        );
      }

      // Verificação de usuários permitidos
      if (
        foundCoupon.users?.length &&
        !foundCoupon.users.some((allowedUser) =>
          allowedUser.id.equals(user?.id),
        )
      ) {
        return left(new BadError('Cupom não disponível para esse usuário!'));
      }

      // Verificação de validade do cupom
      const today = new Date();
      if (foundCoupon.expiresAt <= today) {
        return left(
          new BadError('Cupom expirado! Por favor tente outro cupom'),
        );
      }

      // Filtrar produtos aplicáveis ao cupom
      const productsAvailable: UniqueEntityID[] = [];

      if (foundCoupon.categories?.length) {
        const categoryProducts = await this.productsRepository.findMany({
          limit: 999,
          page: 0,
          company: order.get('companyId')?.toString(),
          filter: {
            category_id: foundCoupon.categories.map((c) => c.id.toString()),
          },
        });

        productsAvailable.push(
          ...categoryProducts.data.map((p) => p.get('productTemplateId')),
        );
      }

      if (foundCoupon.products?.length) {
        productsAvailable.push(...foundCoupon.products.map((p) => p.id));
      }

      const applicableProducts = products.filter((p) =>
        productsAvailable.some((id) => p.get('productTemplateId').equals(id)),
      );

      if (!applicableProducts.length) {
        return left(new BadError('Sem produtos válidos para esse cupom'));
      }

      // Aplicação de desconto
      if (foundCoupon.type === 'FREE_SHIPPING') {
        const shippingFee = new Amount(order.get('deliveryFee'));
        const discountValue = foundCoupon.maxDiscount?.float
          ? Math.min(shippingFee.float, foundCoupon.maxDiscount.float)
          : shippingFee.float;

        coupon.update({
          total: new Amount({ amount: discountValue }),
          type: coupon.get('type'),
          couponCode: foundCoupon.code,
        });
      } else if (
        foundCoupon.type === 'PERCENT_SHIPPING' ||
        foundCoupon.type === 'FIXED_SHIPPING'
      ) {
        let percentageValue = foundCoupon.percentageValue;

        if (foundCoupon.type === 'FIXED_SHIPPING') {
          const fee = new Amount(order.get('deliveryFee'));

          const value = new Amount(foundCoupon.fixedValue);

          if (fee.float < value.float) value.set(fee);

          percentageValue = value.mul(100).div(fee.float).float;
        }

        const discount = new Amount(order.get('deliveryFee')).discount(
          percentageValue,
        );

        if (
          foundCoupon.maxDiscount?.float &&
          discount.float > foundCoupon.maxDiscount.float
        ) {
          discount.set(foundCoupon.maxDiscount);
        }

        coupon.update({
          total: new Amount(discount),
          type: coupon.get('type'),
          couponCode: foundCoupon.code,
        });
      } else {
        const linesToDiscount = lines.filter((l) =>
          productsAvailable.some((id) => l.get('productId')?.equals(id)),
        );

        const sum = linesToDiscount.reduce(
          (acc, cur) => acc.add(cur.get('subtotal')),
          new Amount(),
        );

        let percentage =
          foundCoupon.type === 'PERCENTAGE' ? foundCoupon.percentageValue : 0;

        if (foundCoupon.type === 'FIXED') {
          const fixedAmount = new Amount(foundCoupon.fixedValue);

          if (sum.float < fixedAmount.float) fixedAmount.set(sum);
          percentage = fixedAmount.mul(100).div(sum.float).float;
        }

        const totalDiscount = new Amount(sum).discount(percentage);

        if (
          foundCoupon.maxDiscount?.float &&
          totalDiscount.float > foundCoupon.maxDiscount.float
        ) {
          totalDiscount.set(foundCoupon.maxDiscount);
          percentage = sum.percentage(totalDiscount).float;
        }

        linesToDiscount.forEach((l) => {
          const subtotal = new Amount(l.get('subtotal'));
          const total = subtotal.discount(percentage);

          const discount = new Amount(subtotal).sub(total);
          l.update({
            total: total,
            discount,
            percentageDiscount: percentage,
            fixedDiscount: discount,
          });
        });

        coupon.update({
          total: totalDiscount,
          type: coupon.get('type'),
          couponCode: foundCoupon.code,
        });
      }
    }

    // Atualização do pedido com os descontos aplicados
    const discount = coupons.reduce(
      (acc, cur) => acc.add(cur.get('total')),
      new Amount(),
    );
    const total = new Amount(order.get('subtotal')).add(
      order.get('deliveryFee'),
    );

    if (discount.float > total.float) discount.set(total);

    order.update({ discount, total: total.sub(discount) });

    return right({ order });
  }
}
