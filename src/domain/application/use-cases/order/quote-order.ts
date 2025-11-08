import { Either, left, right } from '@/core/either';
import { Amount } from '@/core/entities/amount';
import { UniqueEntityID } from '@/core/entities/unique-entity-id';
import {
  ResourceNotFoundError,
  UserWithoutPermissionError,
} from '@/core/errors';
import {
  CouponType,
  DeliveryType,
  Order,
  OrderCoupon,
  OrderLine,
  User,
} from '@/domain/enterprise/entities';
import { Injectable } from '@nestjs/common';

import { CompaniesRepository, UsersRepository } from '../../repositories';
import { ApplyDiscount } from './apply-discount';
import { VerifyOrderValues } from './verify-order-values';

interface QuoteOrderUseCaseRequest {
  createdBy?: string;
  companyId?: string;
  latitude?: number;
  longitude?: number;
  deliveryAddress?: string;
  deliveryNumber?: string;
  deliveryNeighborhood?: string;
  deliveryCity?: string;
  deliveryState?: string;
  deliveryCountry?: string;
  deliveryPostalCode?: string;
  deliveryFee?: number;
  deliveryType?: DeliveryType;
  clientId?: string;
  useCustomDeliveryFee?: boolean | null;
  lines: {
    productId: string;
    couponId?: string | null;
    sku?: string;
    name?: string;
    quantity: number;
    unitPrice: number;
    subtotal?: number;
    fixedDiscount?: number;
    percentageDiscount?: number;
    discount?: number;
    total?: number;
  }[];
  coupons?: {
    couponId: string;
    type: CouponType;
    total: number;
  }[];
}

type QuoteOrderUseCaseResponse = Either<
  ResourceNotFoundError | UserWithoutPermissionError,
  {
    order: Order;
  }
>;

@Injectable()
export class QuoteOrderUseCase {
  constructor(
    private usersRepository: UsersRepository,
    private companiesRepository: CompaniesRepository,
    private verifyOrderValues: VerifyOrderValues,
    private applyDiscount: ApplyDiscount,
  ) {}

  async execute({
    createdBy,
    companyId,
    latitude = 0,
    longitude = 0,
    deliveryAddress = '',
    deliveryNumber = '',
    deliveryNeighborhood = '',
    deliveryCity = '',
    deliveryState = '',
    deliveryCountry = '',
    deliveryPostalCode = '',
    clientId,
    deliveryFee,
    deliveryType,
    useCustomDeliveryFee,
    lines,
    coupons = [],
  }: QuoteOrderUseCaseRequest): Promise<QuoteOrderUseCaseResponse> {
    let user: User | null = null;

    if (createdBy) {
      user = await this.usersRepository.findById(createdBy);

      if (!user) {
        return left(new ResourceNotFoundError('created_by', createdBy));
      }
    }

    const currentCompany = companyId || user?.get('companyId')?.toString();

    if (!currentCompany)
      return left(new ResourceNotFoundError('company_id', ''));

    const company = await this.companiesRepository.findById(currentCompany);

    if (!company) {
      return left(new ResourceNotFoundError('company_id', currentCompany));
    }

    let customer: User | null = null;

    if (clientId) {
      customer = await this.usersRepository.findById(clientId);

      if (!customer)
        return left(new ResourceNotFoundError('client_id', clientId));
    }

    let order = Order.create({
      provider: 'BACKOFFICE',
      status: 'DRAFT',
      createdAt: new Date(),
      createdBy: new UniqueEntityID(createdBy),
      companyId: new UniqueEntityID(currentCompany),
      clientId: new UniqueEntityID(clientId),
      latitude,
      longitude,
      deliveryAddress,
      deliveryNumber,
      deliveryNeighborhood,
      deliveryCity,
      deliveryState,
      deliveryCountry,
      deliveryPostalCode,
      clientName: customer?.get('name') || '',
      contactPhone: customer?.get('phone') || '',
      recipientName: customer?.get('name') || '',
      recipientPhone: customer?.get('phone') || '',
      recipientDocument: customer?.get('document') || '',
      deliveryFee: new Amount({ amount: deliveryFee || 0 }),
      deliveryType,
      discount: new Amount({ amount: 0 }),
      subtotal: new Amount({ amount: 0 }),
      total: new Amount({ amount: 0 }),
    });

    if (user || customer) {
      order.get('coupons').update(
        coupons.map((coupon) =>
          OrderCoupon.create({
            orderId: order.id,
            appliedBy: user!.id || customer!.id,
            couponId: new UniqueEntityID(coupon.couponId),
            type: coupon.type,
            total: new Amount({ amount: coupon.total }),
          }),
        ),
      );
    }

    order.get('lines').update(
      lines.map((line) =>
        OrderLine.create({
          productId: new UniqueEntityID(line.productId),
          sku: line.sku || '',
          name: line.name || '',
          quantity: line.quantity,
          percentageDiscount: line.percentageDiscount || 0,
          fixedDiscount: new Amount({ amount: line.fixedDiscount || 0 }),
          discount: new Amount({ amount: line.discount || 0 }),
          unitPrice: new Amount({ amount: line.unitPrice || 0 }),
          subtotal: new Amount({ amount: line.subtotal || 0 }),
          total: new Amount({ amount: line.total || 0 }),
          orderId: order.id,
          companyId: order.get('companyId'),
        }),
      ),
    );

    const valuesVerify = await this.verifyOrderValues.execute({
      order,
      user: user || undefined,
      useCustomDeliveryFee,
      isQuotation: true,
    });

    if (valuesVerify.isLeft()) return valuesVerify;

    order = valuesVerify.value.order;

    const applyDiscount = await this.applyDiscount.execute({ order });

    if (applyDiscount.isLeft()) return applyDiscount;

    order = applyDiscount.value.order;

    return right({ order });
  }
}
