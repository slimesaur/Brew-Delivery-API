import { Amount } from '@/core/entities/amount';
import { UniqueEntityID } from '@/core/entities/unique-entity-id';
import { OrderLine, OrderLineProps } from '@/domain/enterprise/entities';
import { PrismaOrderLineMapper } from '@/infra/database/prisma/mappers';
import { PrismaService } from '@/infra/database/prisma/prisma.service';
import { faker } from '@faker-js/faker';
import { Injectable } from '@nestjs/common';

export function makeOrderLine(
  override: Partial<OrderLineProps> = {},
  id?: UniqueEntityID,
) {
  const unitPrice = new Amount({ amount: Number(faker.finance.amount()) });
  const quantity = faker.number.int({ min: 1, max: 10 });
  const subtotal = new Amount(unitPrice).mul(quantity);
  const total = new Amount(subtotal);

  const percentageDiscount = faker.number.int({ min: 0, max: 100 });
  const fixedDiscount = new Amount({ amount: Number(faker.finance.amount()) });
  const discount = new Amount();
  if (faker.datatype.boolean()) {
    fixedDiscount.set({ amount: 0 });
    total.percentage(percentageDiscount);
    discount.set(subtotal).sub(total);
  } else {
    discount.set(fixedDiscount);

    if (discount.float > subtotal.float) {
      discount.set(subtotal);
    }

    total.sub(discount);
  }

  const line = OrderLine.create(
    {
      companyId: new UniqueEntityID(),
      orderId: new UniqueEntityID(),
      productId: new UniqueEntityID(),
      sku: faker.commerce.isbn(),
      name: faker.commerce.productName(),
      quantity: quantity,
      percentageDiscount: percentageDiscount,
      fixedDiscount: fixedDiscount,
      subtotal: subtotal,
      unitPrice: unitPrice,
      discount: discount,
      total: total,

      ...override,
    },
    id,
  );

  return line;
}

@Injectable()
export class OrderFactory {
  constructor(private prisma: PrismaService) {}

  async makePrismaOrder(
    data: Partial<OrderLineProps> = {},
  ): Promise<OrderLine> {
    const line = makeOrderLine(data);

    await this.prisma.orderLine.create({
      data: new PrismaOrderLineMapper().toPrisma(line),
    });

    return line;
  }
}
