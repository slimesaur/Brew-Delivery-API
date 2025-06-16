import { UniqueEntityID } from '@/core/entities/unique-entity-id';
import { OrderEvent, OrderEventProps } from '@/domain/enterprise/entities';
import { PrismaOrderEventMapper } from '@/infra/database/prisma/mappers';
import { PrismaService } from '@/infra/database/prisma/prisma.service';
import { faker } from '@faker-js/faker';
import { Injectable } from '@nestjs/common';

export function makeOrderEvent(
  override: Partial<OrderEventProps> = {},
  id?: UniqueEntityID,
) {
  const event = OrderEvent.create(
    {
      orderId: new UniqueEntityID(),
      code: faker.string.alphanumeric(10),
      name: faker.commerce.productName(),
      description: faker.commerce.productDescription(),
      externalId: faker.string.uuid(),
      ...override,
    },
    id,
  );

  return event;
}

@Injectable()
export class OrderFactory {
  constructor(private prisma: PrismaService) {}

  async makePrismaOrder(
    data: Partial<OrderEventProps> = {},
  ): Promise<OrderEvent> {
    const event = makeOrderEvent(data);

    await this.prisma.orderEvent.create({
      data: new PrismaOrderEventMapper().toPrisma(event),
    });

    return event;
  }
}
