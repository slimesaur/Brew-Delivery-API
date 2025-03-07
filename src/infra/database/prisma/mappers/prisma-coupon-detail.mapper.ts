import { Amount } from '@/core/entities/amount';
import { UniqueEntityID } from '@/core/entities/unique-entity-id';
import { CouponDetails } from '@/domain/enterprise/entities';
import { ModelName } from '@/domain/enterprise/entities/value-objects/model-name';
import { Category, Coupon, ProductTemplate } from '@prisma/client';

interface RawCouponDetails extends Coupon {
  products: ProductTemplate[];
  categories: Category[];
  users: { id: string; name: string }[];
}

export class PrismaCouponDetailMapper {
  static toDomain(raw: RawCouponDetails): CouponDetails {
    return CouponDetails.create({
      couponId: new UniqueEntityID(raw.id),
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
      users: raw.users.map((u) =>
        ModelName.create({
          id: new UniqueEntityID(u.id),
          name: u.name,
        }),
      ),
      categories: raw.categories.map((c) =>
        ModelName.create({
          id: new UniqueEntityID(c.id),
          name: c.name,
        }),
      ),
      products: raw.products.map((p) =>
        ModelName.create({
          id: new UniqueEntityID(p.id),
          name: p.name,
        }),
      ),
    });
  }
}
