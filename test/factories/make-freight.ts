import { faker } from '@faker-js/faker';

import { UniqueEntityID } from '@/core/entities/unique-entity-id';
import { Freight, FreightProps } from '@/domain/enterprise/entities';
import { Injectable } from '@nestjs/common';
import { PrismaService } from '@/infra/database/prisma/prisma.service';
import { PrismaFreightMapper } from '@/infra/database/prisma/mappers/prisma-freight-mapper';
import { Amount } from '@/core/entities/amount';

export function makeFreight(
  override: Partial<FreightProps> = {},
  id?: UniqueEntityID,
) {
  const freight = Freight.create(
    {
      maxDistance: faker.helpers.rangeToNumber({ min: 50, max: 100 }),
      baseValue: new Amount({
        amount: faker.helpers.rangeToNumber({ min: 0, max: 100 }),
      }),
      perKmValue: new Amount({
        amount: faker.helpers.rangeToNumber({ min: 0, max: 100 }),
      }),
      otherValues: {
        ...Object.fromEntries(
          Array.from({
            length: faker.helpers.rangeToNumber({ min: 1, max: 5 }),
          }).map(() => [
            faker.helpers.rangeToNumber({ min: 1, max: 10 }),
            new Amount({
              amount: faker.helpers.rangeToNumber({ min: 0, max: 5 }),
            }),
          ]),
        ),
      },
      companyId: new UniqueEntityID(),
      ...override,
    },
    id,
  );

  return freight;
}

@Injectable()
export class FreightFactory {
  constructor(private prisma: PrismaService) {}

  async makePrismaFreight(data: Partial<FreightProps> = {}): Promise<Freight> {
    const freight = makeFreight(data);

    await this.prisma.freight.create({
      data: PrismaFreightMapper.toPrisma(freight),
    });

    return freight;
  }
}
