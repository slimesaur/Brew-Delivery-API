import { CreateCouponUseCase } from '@/domain/application/use-cases';
import { Roles } from '@/infra/auth/roles';
import { CurrentUser, UserPayload } from '@/infra/http/decorators';
import { ZodValidationPipe } from '@/infra/http/pipes';
import { Body, Controller, Post } from '@nestjs/common';
import { z } from 'zod';

const bodySchema = z.object({
  name: z.string(),
  code: z.string().transform((val) => val.toUpperCase()),
  type: z.enum([
    'FIXED',
    'PERCENTAGE',
    'FREE_SHIPPING',
    'PERCENT_SHIPPING',
    'FIXED_SHIPPING',
  ]),
  description: z.string(),
  fixed_value: z.coerce.number(),
  percentage_value: z.coerce.number(),
  is_percentage: z.boolean(),
  is_fixed: z.boolean(),
  is_single_use: z.boolean(),
  limit_of_uses: z.coerce.number(),
  minimum_order_value: z.coerce.number(),
  minimum_orders: z.coerce.number(),
  max_discount: z.coerce.number(),
  expires_at: z.coerce.date(),
  active: z.boolean().optional().default(false),
  company_id: z.string().optional(),
  user_ids: z.array(z.string()).optional(),
  category_ids: z.array(z.string()).optional(),
  product_ids: z.array(z.string()).optional(),
});

const bodyValidationPipe = new ZodValidationPipe(bodySchema);

type BodySchema = z.infer<typeof bodySchema>;

@Controller('/coupons')
@Roles(['admin', 'employee'])
export class CreateCouponController {
  constructor(private createCoupon: CreateCouponUseCase) {}

  @Post()
  async handle(
    @Body(bodyValidationPipe) body: BodySchema,
    @CurrentUser() user: UserPayload,
  ) {
    const {
      name,
      code,
      active,
      type,
      description,
      fixed_value,
      percentage_value,
      is_percentage,
      is_fixed,
      is_single_use,
      limit_of_uses,
      minimum_order_value,
      minimum_orders,
      max_discount,
      expires_at,
      company_id,
      user_ids,
      category_ids,
      product_ids,
    } = body;

    const result = await this.createCoupon.execute({
      name,
      code,
      active,
      type,
      description,
      fixedValue: fixed_value,
      percentageValue: percentage_value,
      isPercentage: is_percentage,
      isFixed: is_fixed,
      isSingleUse: is_single_use,
      limitOfUses: limit_of_uses,
      minimumOrderValue: minimum_order_value,
      minimumOrders: minimum_orders,
      maxDiscount: max_discount,
      expiresAt: expires_at,
      companyId: company_id,
      userIds: user_ids,
      categoryIds: category_ids,
      productIds: product_ids,
      userId: user.sub,
    });

    if (result.isLeft()) {
      throw result.value;
    }

    return result.value.coupon;
  }
}
