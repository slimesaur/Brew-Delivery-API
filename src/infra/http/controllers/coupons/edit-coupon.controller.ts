import { EditCouponUseCase } from '@/domain/application/use-cases';
import { Roles } from '@/infra/auth/roles';
import { CurrentUser, UserPayload } from '@/infra/http/decorators';
import { ZodValidationPipe } from '@/infra/http/pipes';
import { Body, Controller, Param, Patch } from '@nestjs/common';
import { z } from 'zod';

const bodySchema = z.object({
  name: z.string().optional(),
  code: z
    .string()
    .transform((val) => val.toUpperCase())
    .optional(),
  type: z
    .enum([
      'FIXED',
      'PERCENTAGE',
      'FREE_SHIPPING',
      'PERCENT_SHIPPING',
      'FIXED_SHIPPING',
    ])
    .optional(),
  description: z.string().optional(),
  fixed_value: z.coerce.number().optional(),
  percentage_value: z.coerce.number().optional(),
  is_percentage: z.boolean().optional(),
  is_fixed: z.boolean().optional(),
  is_single_use: z.boolean().optional(),
  limit_of_uses: z.coerce.number().optional(),
  minimum_order_value: z.coerce.number().optional(),
  minimum_orders: z.coerce.number().optional(),
  max_discount: z.coerce.number().optional(),
  expires_at: z.coerce.date().optional(),
  active: z.boolean().optional(),
  company_id: z.string().optional().nullable(),
  user_ids: z.array(z.string()).optional(),
  category_ids: z.array(z.string()).optional(),
  product_ids: z.array(z.string()).optional(),
});

const bodyValidationPipe = new ZodValidationPipe(bodySchema);

type BodySchema = z.infer<typeof bodySchema>;

@Controller('/coupons/:id')
@Roles(['admin', 'employee'])
export class EditCouponController {
  constructor(private editCoupon: EditCouponUseCase) {}

  @Patch()
  async handle(
    @Param('id') id: string,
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

    const result = await this.editCoupon.execute({
      id,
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
