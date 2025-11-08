import { RegisterOrderUseCase } from '@/domain/application/use-cases';
import { CouponType } from '@/domain/enterprise/entities';
import { Roles } from '@/infra/auth/roles';
import { CurrentUser, UserPayload } from '@/infra/http/decorators';
import { ZodValidationPipe } from '@/infra/http/pipes';
import { Body, Controller, HttpCode, Post } from '@nestjs/common';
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

const paymentSchema = z.object({
  method: z.enum(['CREDIT_CARD', 'PIX', 'ON_DELIVERY']),
  amount: z.number().min(0),
  metadata: z.record(z.any()).optional(),
});

const bodySchema = z.object({
  provider: z
    .enum([
      'APP',
      'BACKOFFICE',
      'IFOOD',
      'UBER_EATS',
      'RAPPI',
      'DELIVERY_CENTER',
      'OTHER',
    ])
    .default('BACKOFFICE'),
  latitude: z.number(),
  longitude: z.number(),
  delivery_address: z.string(),
  delivery_number: z.string(),
  delivery_neighborhood: z.string(),
  delivery_city: z.string(),
  delivery_state: z.string(),
  delivery_country: z.string(),
  delivery_postal_code: z.string(),
  client_name: z.string(),
  client_id: z.string(),
  contact_phone: z.string(),
  recipient_name: z.string(),
  recipient_phone: z.string(),
  recipient_document: z.string(),
  company_id: z.string().optional(),
  delivery_fee: z.number().optional(),
  delivery_type: z
    .enum(['DELIVERY', 'TAKEOUT', 'DINE_IN', 'INDOOR'])
    .default('DELIVERY')
    .optional(),
  use_custom_delivery_fee: z.boolean().nullable().optional(),
  discount: z.number().optional(),
  subtotal: z.number().optional(),
  total: z.number().optional(),
  lines: z.array(lineSchema),
  coupons: z.array(couponSchema),
  payments: z.array(paymentSchema).optional(),
});

const bodyValidationPipe = new ZodValidationPipe(bodySchema);

type BodySchema = z.infer<typeof bodySchema>;

@Controller('/orders')
@Roles(['employee'])
export class RegisterOrderController {
  constructor(private registerOrderUseCase: RegisterOrderUseCase) {}

  @Post()
  @HttpCode(201)
  async handle(
    @Body(bodyValidationPipe) body: BodySchema,
    @CurrentUser() user: UserPayload,
  ) {
    const { lines, coupons, payments, ...order } = body;

    const result = await this.registerOrderUseCase.execute({
      ...order,
      createdBy: user.sub,
      companyId: order.company_id || user.company_id,
      latitude: order.latitude,
      longitude: order.longitude,
      provider: order.provider,
      deliveryAddress: order.delivery_address,
      deliveryNumber: order.delivery_number,
      deliveryNeighborhood: order.delivery_neighborhood,
      deliveryCity: order.delivery_city,
      deliveryState: order.delivery_state,
      deliveryCountry: order.delivery_country,
      deliveryPostalCode: order.delivery_postal_code,
      clientName: order.client_name,
      clientId: order.client_id,
      contactPhone: order.contact_phone,
      recipientName: order.recipient_name,
      recipientPhone: order.recipient_phone,
      recipientDocument: order.recipient_document,
      deliveryFee: order.delivery_fee || 0,
      deliveryType: order.delivery_type,
      useCustomDeliveryFee: order.use_custom_delivery_fee,
      discount: order.discount || 0,
      subtotal: order.subtotal || 0,
      total: order.total || 0,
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
      coupons: coupons.map((c) => ({
        couponId: c.coupon_id,
        total: c.total || 0,
        type: c.type as CouponType,
      })),
      payments: payments?.map((p) => ({
        method: p.method,
        amount: p.amount,
        metadata: p.metadata,
      })),
    });

    if (result.isLeft()) {
      throw result.value;
    }

    return result.value.order;
  }
}
