import { Amount } from '@/core/entities/amount';
import { UniqueEntityID } from '@/core/entities/unique-entity-id';
import { Coupon } from '@/domain/enterprise/entities';
import { Coupon as PrismaCoupon, Prisma } from '@prisma/client';

export class PrismaCouponMapper {
  static toDomain(raw: PrismaCoupon): Coupon {
    return Coupon.create(
      {
        name: raw.name,
        code: raw.code,
        active: raw.active,
        type: raw.type,
        description: raw.description,
        fixedValue: new Amount({ amount: raw.fixed_value, isInteger: true }),
        percentageValue: raw.percentage_value,
        isPercentage: raw.is_percentage,
        isFixed: raw.is_fixed,
        isSingleUse: raw.is_single_use,
        limitOfUses: raw.limit_of_uses,
        totalOfUsed: raw.total_of_used,
        minimumOrderValue: new Amount({
          amount: raw.minimum_order_value,
          isInteger: true,
        }),
        minimumOrders: raw.minimum_orders,
        maxDiscount: new Amount({ amount: raw.max_discount, isInteger: true }),
        expiresAt: raw.expires_at,
        createdAt: raw.created_at,
        updatedAt: raw.updated_at,
        deletedAt: raw.deleted_at,
        // categories: [],
        // products: [],
        // users: [],
      },
      new UniqueEntityID(raw.id),
    );
  }

  static toPrisma(coupon: Coupon): Prisma.CouponUncheckedCreateInput {
    return {
      id: coupon.id.toString(),
      name: coupon.get('name'),
      code: coupon.get('code'),
      active: coupon.get('active'),
      type: coupon.get('type'),
      description: coupon.get('description'),
      fixed_value: coupon.get('fixedValue').integer,
      percentage_value: coupon.get('percentageValue'),
      is_percentage: coupon.get('isPercentage'),
      is_fixed: coupon.get('isFixed'),
      is_single_use: coupon.get('isSingleUse'),
      limit_of_uses: coupon.get('limitOfUses'),
      total_of_used: coupon.get('totalOfUsed'),
      minimum_order_value: coupon.get('minimumOrderValue').integer,
      minimum_orders: coupon.get('minimumOrders'),
      max_discount: coupon.get('maxDiscount').integer,
      expires_at: coupon.get('expiresAt'),
      created_at: coupon.get('createdAt'),
      updated_at: coupon.get('updatedAt'),
      deleted_at: coupon.get('deletedAt'),
    };
  }
}
