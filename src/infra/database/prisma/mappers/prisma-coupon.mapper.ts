import { Amount } from '@/core/entities/amount';
import { UniqueEntityID } from '@/core/entities/unique-entity-id';
import {
  Coupon,
  CouponCategory,
  CouponCategoryList,
  CouponProduct,
  CouponProductList,
  CouponProps,
  CouponUser,
  CouponUserList,
} from '@/domain/enterprise/entities';
import {
  Category as PrismaCategory,
  Coupon as PrismaCoupon,
  Prisma,
  ProductTemplate as PrismaProductTemplate,
  User as PrismaUser,
} from '@prisma/client';

import { FieldMapping, Mapper } from './mapper';

interface RawCoupon extends PrismaCoupon {
  users?: PrismaUser[];
  categories?: PrismaCategory[];
  products?: PrismaProductTemplate[];
}

export class PrismaCouponMapper extends Mapper<
  Coupon,
  RawCoupon,
  Prisma.CouponUncheckedCreateInput
> {
  protected fieldMappings: FieldMapping[] = [
    { domainKey: 'name', prismaKey: 'name' },
    { domainKey: 'code', prismaKey: 'code' },
    { domainKey: 'active', prismaKey: 'active' },
    { domainKey: 'type', prismaKey: 'type' },
    { domainKey: 'description', prismaKey: 'description' },
    {
      domainKey: 'fixedValue',
      prismaKey: 'fixed_value',
      parserDomain: (value) => new Amount({ amount: value, isInteger: true }),
    },
    { domainKey: 'percentageValue', prismaKey: 'percentage_value' },
    { domainKey: 'isPercentage', prismaKey: 'is_percentage' },
    { domainKey: 'isFixed', prismaKey: 'is_fixed' },
    { domainKey: 'isSingleUse', prismaKey: 'is_single_use' },
    { domainKey: 'limitOfUses', prismaKey: 'limit_of_uses' },
    { domainKey: 'totalOfUsed', prismaKey: 'total_of_used' },
    {
      domainKey: 'minimumOrderValue',
      prismaKey: 'minimum_order_value',
      parserDomain: (value) => new Amount({ amount: value, isInteger: true }),
    },
    { domainKey: 'minimumOrders', prismaKey: 'minimum_orders' },
    {
      domainKey: 'maxDiscount',
      prismaKey: 'max_discount',
      parserDomain: (value) => new Amount({ amount: value, isInteger: true }),
    },
    { domainKey: 'expiresAt', prismaKey: 'expires_at' },
    {
      domainKey: 'companyId',
      prismaKey: 'company_id',
      parserDomain: (value) => (value ? new UniqueEntityID(value) : null),
    },
    { domainKey: 'createdAt', prismaKey: 'created_at' },
    { domainKey: 'updatedAt', prismaKey: 'updated_at' },
    { domainKey: 'deletedAt', prismaKey: 'deleted_at' },
  ];

  toDomain(raw: RawCoupon): Coupon {
    const props = {} as CouponProps;

    for (const field of this.fieldMappings) {
      props[field.domainKey] = this.parseField(raw, field);
    }

    // Map relations
    props.users = new CouponUserList(
      raw.users?.map((user) =>
        CouponUser.create({
          couponId: new UniqueEntityID(raw.id),
          userId: new UniqueEntityID(user.id),
        }),
      ) ?? [],
    );

    props.categories = new CouponCategoryList(
      raw.categories?.map((category) =>
        CouponCategory.create({
          couponId: new UniqueEntityID(raw.id),
          categoryId: new UniqueEntityID(category.id),
        }),
      ) ?? [],
    );

    props.products = new CouponProductList(
      raw.products?.map((product) =>
        CouponProduct.create({
          couponId: new UniqueEntityID(raw.id),
          productId: new UniqueEntityID(product.id),
        }),
      ) ?? [],
    );

    return Coupon.create(props, new UniqueEntityID(raw.id));
  }

  toPrisma(
    coupon: Coupon,
    isUpdate = false,
  ): Prisma.CouponUncheckedCreateInput {
    const prismaData = super.toPrisma(
      coupon,
    ) as Prisma.CouponUncheckedCreateInput;

    const nestedFields = isUpdate
      ? this.toNestedFieldsUpdate(coupon)
      : this.toNestedFieldsCreate(coupon);

    return {
      ...prismaData,
      ...nestedFields,
    };
  }

  private toNestedFieldsCreate(
    coupon: Coupon,
  ): Pick<
    Prisma.CouponUncheckedCreateInput,
    'users' | 'categories' | 'products'
  > {
    return {
      users: {
        connect: coupon.props.users.getItems().map((user) => ({
          id: user.props.userId.toString(),
        })),
      },
      categories: {
        connect: coupon.props.categories.getItems().map((category) => ({
          id: category.props.categoryId.toString(),
        })),
      },
      products: {
        connect: coupon.props.products.getItems().map((product) => ({
          id: product.props.productId.toString(),
        })),
      },
    };
  }

  private toNestedFieldsUpdate(
    coupon: Coupon,
  ): Pick<
    Prisma.CouponUncheckedUpdateInput,
    'users' | 'categories' | 'products'
  > {
    return {
      users: {
        set: coupon.props.users.getItems().map((user) => ({
          id: user.props.userId.toString(),
        })),
      },
      categories: {
        set: coupon.props.categories.getItems().map((category) => ({
          id: category.props.categoryId.toString(),
        })),
      },
      products: {
        set: coupon.props.products.getItems().map((product) => ({
          id: product.props.productId.toString(),
        })),
      },
    };
  }
}
