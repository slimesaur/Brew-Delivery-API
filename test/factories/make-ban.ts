import { faker } from '@faker-js/faker';
import { cpf } from 'cpf-cnpj-validator';

import { UniqueEntityID } from '@/core/entities/unique-entity-id';
import { Ban, BanProps } from '@/domain/enterprise/entities';
import { Injectable } from '@nestjs/common';
import { PrismaService } from '@/infra/database/prisma/prisma.service';
import { PrismaBanMapper } from '@/infra/database/prisma/mappers/prisma-ban-mapper';
import { randomArrayElement } from 'test/utils/random-array-element';

export function makeBan(override: Partial<BanProps> = {}, id?: UniqueEntityID) {
  let valueType =
    override?.type || randomArrayElement(['EMAIL', 'PHONE', 'DOCUMENT']);
  let value = override?.value || null;

  if (!value) {
    if (valueType === 'EMAIL') {
      value = faker.internet.email().toLocaleLowerCase();
    } else if (valueType === 'PHONE') {
      value = faker.helpers.fromRegExp('+[0-9]{11,13}');
    } else {
      value = cpf.generate();
    }
  }

  const ban = Ban.create(
    {
      type: valueType,
      value: value || faker.internet.email(),
      createdBy: new UniqueEntityID(),
      ...override,
    },
    id,
  );

  return ban;
}

@Injectable()
export class BanFactory {
  constructor(private prisma: PrismaService) {}

  async makePrismaBan(data: Partial<BanProps> = {}): Promise<Ban> {
    const ban = makeBan(data);

    await this.prisma.ban.create({
      data: PrismaBanMapper.toPrisma(ban),
    });

    return ban;
  }
}
