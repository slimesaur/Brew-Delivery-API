import { Amount } from '@/core/entities/amount';
import { UniqueEntityID } from '@/core/entities/unique-entity-id';
import {
  Order,
  OrderCouponList,
  OrderEventList,
  OrderLineList,
  OrderProps,
} from '@/domain/enterprise/entities';
import { PrismaOrderMapper } from '@/infra/database/prisma/mappers';
import { PrismaService } from '@/infra/database/prisma/prisma.service';
import { faker } from '@faker-js/faker';
import { Injectable } from '@nestjs/common';
import { cpf } from 'cpf-cnpj-validator';

import { makeOrderLine } from './make-order-line';

export function makeOrder(
  override: Partial<OrderProps> = {},
  id?: UniqueEntityID,
) {
  const order = Order.create(
    {
      clientId: new UniqueEntityID(),
      createdBy: new UniqueEntityID(),
      companyId: new UniqueEntityID(),
      status: 'DRAFT',
      latitude: faker.location.latitude(),
      longitude: faker.location.longitude(),
      deliveryAddress: faker.location.street(),
      deliveryNumber: faker.location.buildingNumber(),
      deliveryNeighborhood: faker.location.direction(),
      deliveryCity: faker.location.city(),
      deliveryState: faker.location.state(),
      deliveryCountry: faker.location.country(),
      deliveryPostalCode: faker.location.zipCode(),
      clientName: faker.person.fullName(),
      contactPhone: faker.helpers.fromRegExp('+[0-9]{11,13}'),
      recipientName: faker.person.fullName(),
      recipientPhone: faker.helpers.fromRegExp('+[0-9]{11,13}'),
      recipientDocument: cpf.generate(),
      deliveryFee: new Amount({ amount: Number(faker.finance.amount()) }),
      discount: new Amount({ amount: Number(faker.finance.amount()) }),
      subtotal: new Amount({ amount: Number(faker.finance.amount()) }),
      total: new Amount({ amount: Number(faker.finance.amount()) }),
      lines: new OrderLineList([makeOrderLine()]),
      events: new OrderEventList(),
      coupons: new OrderCouponList(),
      ...override,
    },
    id,
  );

  return order;
}

@Injectable()
export class OrderFactory {
  constructor(private prisma: PrismaService) {}

  async makePrismaOrder(data: Partial<OrderProps> = {}): Promise<Order> {
    const order = makeOrder(data);

    await this.prisma.order.create({
      data: new PrismaOrderMapper().toPrisma(order),
    });

    return order;
  }
}
