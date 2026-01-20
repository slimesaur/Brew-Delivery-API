import { Either, left, right } from '@/core/either';
import { Amount } from '@/core/entities/amount';
import { UniqueEntityID } from '@/core/entities/unique-entity-id';
import {
  BadError,
  ResourceNotFoundError,
  StoreClosedError,
  UserBlockedError,
  UserWithoutPermissionError,
} from '@/core/errors';
import {
  CouponType,
  DeliveryType,
  Order,
  OrderCoupon,
  OrderLine,
  OrderStatus,
} from '@/domain/enterprise/entities';
import { Injectable } from '@nestjs/common';

import {
  CompaniesRepository,
  OrdersRepository,
  SequencesRepository,
  UsersRepository,
} from '../../repositories';
import { ApplyDiscount } from './apply-discount';
import { VerifyOrderValues } from './verify-order-values';

interface RegisterOrderUseCaseRequest {
  displayId?: string;
  externalId?: string;
  provider?:
    | 'APP'
    | 'BACKOFFICE'
    | 'IFOOD'
    | 'UBER_EATS'
    | 'RAPPI'
    | 'DELIVERY_CENTER'
    | 'OTHER';
  createdBy: string;
  companyId?: string;
  latitude: number;
  longitude: number;
  deliveryAddress: string;
  deliveryNumber: string;
  deliveryNeighborhood: string;
  deliveryCity: string;
  deliveryState: string;
  deliveryCountry: string;
  deliveryPostalCode: string;
  clientName: string;
  clientId: string;
  contactPhone: string;
  recipientName: string;
  recipientPhone: string;
  recipientDocument: string;
  deliveryFee: number;
  deliveryType?: DeliveryType;
  useCustomDeliveryFee?: boolean | null;
  discount: number;
  subtotal: number;
  total: number;
  lines: {
    productId: string;
    couponId?: string | null;
    sku: string;
    name: string;
    quantity: number;
    unitPrice: number;
    subtotal: number;
    fixedDiscount: number;
    percentageDiscount: number;
    discount: number;
    total: number;
  }[];
  coupons: {
    couponId: string;
    type: CouponType;
    total: number;
  }[];
  payments?: {
    method: 'CREDIT_CARD' | 'PIX' | 'ON_DELIVERY';
    amount: number;
    metadata?: Record<string, any>;
  }[];
}

type RegisterOrderUseCaseResponse = Either<
  ResourceNotFoundError | UserWithoutPermissionError | BadError,
  {
    order: Order;
  }
>;

@Injectable()
export class RegisterOrderUseCase {
  constructor(
    private ordersRepository: OrdersRepository,
    private usersRepository: UsersRepository,
    private companiesRepository: CompaniesRepository,
    private verifyOrderValues: VerifyOrderValues,
    private applyDiscount: ApplyDiscount,
    private sequencesRepository: SequencesRepository,
  ) {}

  async execute({
    displayId,
    externalId,
    provider = 'BACKOFFICE',
    createdBy,
    companyId,
    latitude,
    longitude,
    deliveryAddress,
    deliveryNumber,
    deliveryNeighborhood,
    deliveryCity,
    deliveryState,
    deliveryCountry,
    deliveryPostalCode,
    clientId,
    clientName,
    contactPhone,
    recipientName,
    recipientPhone,
    recipientDocument,
    deliveryFee,
    deliveryType,
    useCustomDeliveryFee,
    discount,
    subtotal,
    total,
    lines,
    coupons,
    payments = [],
  }: RegisterOrderUseCaseRequest): Promise<RegisterOrderUseCaseResponse> {
    const user = await this.usersRepository.findById(createdBy);

    if (!user) {
      return left(new ResourceNotFoundError('created_by', createdBy));
    }

    const isEndUser = !user.isEmployee;

    let effectiveClientId = clientId;
    let effectiveClientName = clientName;

    if (isEndUser) {
      effectiveClientId = createdBy;
      effectiveClientName = user.get('name');
    }

    const currentCompany = companyId || user.get('companyId')?.toString();

    if (!currentCompany)
      return left(new ResourceNotFoundError('company_id', ''));

    const company = await this.companiesRepository.findById(currentCompany);

    if (!company) {
      return left(new ResourceNotFoundError('company_id', currentCompany));
    }

    if (!company.get('isOpen')) {
      return left(new StoreClosedError());
    }

    if (effectiveClientId) {
      const customer =
        user.id.toString() === effectiveClientId
          ? user
          : await this.usersRepository.findById(effectiveClientId);

      if (!customer)
        return left(new ResourceNotFoundError('client_id', effectiveClientId));

      if (customer.get('isBlocked')) return left(new UserBlockedError());
    }

    if (!isEndUser && !user.isAdmin && !user.companyId?.equals(company.id)) {
      return left(new UserWithoutPermissionError());
    }

    const uid: string[] = [];

    if (company.get('shortName')) {
      uid.push(company.get('shortName') || '');
      uid.push('#');
    }

    if (displayId && !isEndUser) {
      uid.push(displayId);
    }

    let status: OrderStatus = 'DRAFT';

    if (
      !isEndUser &&
      user.isEmployee &&
      deliveryType &&
      deliveryType !== 'DELIVERY'
    ) {
      status = 'APPROVED';
    }

    let order = Order.create({
      displayId: displayId ? uid.join('') : undefined,
      externalId,
      provider,
      status: status,
      createdAt: new Date(),
      createdBy: new UniqueEntityID(createdBy),
      companyId: new UniqueEntityID(currentCompany),
      clientId: effectiveClientId
        ? new UniqueEntityID(effectiveClientId)
        : null,
      latitude,
      longitude,
      deliveryAddress,
      deliveryNumber,
      deliveryNeighborhood,
      deliveryCity,
      deliveryState,
      deliveryCountry,
      deliveryPostalCode,
      clientName: effectiveClientName,
      contactPhone,
      recipientName,
      recipientPhone,
      recipientDocument,
      deliveryFee: new Amount({ amount: deliveryFee }),
      deliveryType,
      discount: new Amount({ amount: discount }),
      subtotal: new Amount({ amount: subtotal }),
      total: new Amount({ amount: total }),
    });

    order.get('coupons').update(
      coupons.map((coupon) =>
        OrderCoupon.create({
          orderId: order.id,
          appliedBy: user.id,
          couponId: new UniqueEntityID(coupon.couponId),
          type: coupon.type,
          total: new Amount({ amount: coupon.total }),
        }),
      ),
    );

    order.get('lines').update(
      lines.map((line) =>
        OrderLine.create({
          productId: new UniqueEntityID(line.productId),
          sku: line.sku,
          name: line.name,
          quantity: line.quantity,
          percentageDiscount: line.percentageDiscount,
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

    if (user.isEmployee) {
      payments.forEach((payment) => {
        order.addPayment({
          status: 'PENDING',
          method: payment.method,
          amount: new Amount({ amount: payment.amount }),
          metadata: payment.metadata ?? {},
        });
      });
    }

    const valuesVerify = await this.verifyOrderValues.execute({
      order,
      user,
      useCustomDeliveryFee,
    });

    if (valuesVerify.isLeft()) return valuesVerify;

    order = valuesVerify.value.order;

    const applyDiscount = await this.applyDiscount.execute({ order });

    if (applyDiscount.isLeft()) return applyDiscount;

    order = applyDiscount.value.order;

    if (!order.get('displayId')) {
      const sequence = await this.sequencesRepository.getSequence(
        'order',
        order.get('companyId').toString(),
      );

      uid.push(sequence.toString());

      order.update({
        displayId: uid.join(''),
      });
    }

    await this.ordersRepository.create(order);

    return right({ order });
  }
}
