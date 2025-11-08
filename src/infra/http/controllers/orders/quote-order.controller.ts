import { QuoteOrderUseCase } from '@/domain/application/use-cases';
import { CouponType } from '@/domain/enterprise/entities';
import { Public } from '@/infra/auth/public';
import { CurrentUser, UserPayload } from '@/infra/http/decorators';
import { ZodValidationPipe } from '@/infra/http/pipes';
import { Body, Controller, Post } from '@nestjs/common';
import { z } from 'zod';

const lineSchema = z.object({
  product_id: z.string(),
  coupon_id: z.string().nullable().optional(),
  sku: z.string().optional(),
  name: z.string().optional(),
  quantity: z.number().min(1),
  unit_price: z.number().min(0),
  subtotal: z.number().min(0).optional(),
  fixed_discount: z.number().min(0).optional(),
  percentage_discount: z.number().min(0).optional(),
  discount: z.number().min(0).optional(),
  total: z.number().min(0).optional(),
});

const couponSchema = z.object({
  coupon_id: z.string(),
  type: z.enum([
    'FREE_SHIPPING',
    'PERCENTAGE',
    'FIXED_AMOUNT',
    'PERCENT_SHIPPING',
    'FIXED_SHIPPING',
  ]),
  total: z.number().min(0).optional(),
});

const bodySchema = z.object({
  latitude: z.number().optional(),
  longitude: z.number().optional(),
  delivery_address: z.string().optional(),
  delivery_number: z.string().optional(),
  delivery_neighborhood: z.string().optional(),
  delivery_city: z.string().optional(),
  delivery_state: z.string().optional(),
  delivery_country: z.string().optional(),
  delivery_postal_code: z.string().optional(),
  delivery_fee: z.number().optional(),
  delivery_type: z
    .enum(['DELIVERY', 'TAKEOUT', 'DINE_IN', 'INDOOR'])
    .default('DELIVERY')
    .optional(),
  client_id: z.string().optional(),
  company_id: z.string().optional(),
  use_custom_delivery_fee: z.boolean().nullable().optional(),
  lines: z.array(lineSchema).min(1),
  coupons: z.array(couponSchema).optional(),
});

const bodyValidationPipe = new ZodValidationPipe(bodySchema);

type BodySchema = z.infer<typeof bodySchema>;

@Controller('/orders-quote')
@Public()
export class QuoteOrderController {
  constructor(private quoteOrderUseCase: QuoteOrderUseCase) {}

  @Post()
  async handle(
    @Body(bodyValidationPipe) body: BodySchema,
    @CurrentUser() user: UserPayload,
  ) {
    const { lines, coupons, ...order } = body;

    const result = await this.quoteOrderUseCase.execute({
      createdBy: user?.sub,
      companyId: order.company_id || user.company_id,
      latitude: order.latitude,
      longitude: order.longitude,
      deliveryAddress: order.delivery_address,
      deliveryNumber: order.delivery_number,
      deliveryNeighborhood: order.delivery_neighborhood,
      deliveryCity: order.delivery_city,
      deliveryState: order.delivery_state,
      deliveryCountry: order.delivery_country,
      deliveryPostalCode: order.delivery_postal_code,
      clientId: order.client_id,
      deliveryFee: order.delivery_fee,
      deliveryType: order.delivery_type,
      useCustomDeliveryFee: order.use_custom_delivery_fee,
      lines: lines.map((l) => ({
        productId: l.product_id,
        couponId: l.coupon_id,
        sku: l.sku || '',
        name: l.name || '',
        quantity: l.quantity,
        unitPrice: l.unit_price,
        subtotal: l.subtotal || 0,
        fixedDiscount: l.fixed_discount || 0,
        percentageDiscount: l.percentage_discount || 0,
        discount: l.discount || 0,
        total: l.total || 0,
      })),
      coupons: coupons?.map((c) => ({
        couponId: c.coupon_id,
        total: c.total || 0,
        type: c.type as CouponType,
      })),
    });

    if (result.isLeft()) {
      throw result.value;
    }

    return result.value.order;
  }
}
