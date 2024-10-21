import { faker } from '@faker-js/faker';

import { UniqueEntityID } from '@/core/entities/unique-entity-id';
import { Freight, FreightProps } from '@/domain/enterprise/entities';
import { Injectable } from '@nestjs/common';
import { PrismaService } from '@/infra/database/prisma/prisma.service';
import { PrismaFreightMapper } from '@/infra/database/prisma/mappers/prisma-freight-mapper';

export function makeFreight(
  override: Partial<FreightProps> = {},
  id?: UniqueEntityID,
) {
  const freight = Freight.create(
    {
      name: faker.person.firstName(),
      description: faker.lorem.sentence(),
      sequence: faker.helpers.rangeToNumber({ min: 0, max: 100 }),
      parentId: new UniqueEntityID(),
      attachmentId: new UniqueEntityID(),
      ...override,
    },
    id,
  );

  return freight;
}

@Injectable()
export class FreightFactory {
  constructor(private prisma: PrismaService) {}

  async makePrismaFreight(
    data: Partial<FreightProps> = {},
  ): Promise<Freight> {
    const freight = makeFreight(data);

    await this.prisma.freight.create({
      data: PrismaFreightMapper.toPrisma(freight),
    });

    return freight;
  }
}
