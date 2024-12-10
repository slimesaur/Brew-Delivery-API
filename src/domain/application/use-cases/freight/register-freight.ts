import { Either, right } from '@/core/either';
import { Amount } from '@/core/entities/amount';
import { UniqueEntityID } from '@/core/entities/unique-entity-id';
import { Freight } from '@/domain/enterprise/entities';
import { resolveValue } from '@/utils/resolve-value';
import { Injectable } from '@nestjs/common';

import { FreightsRepository } from '../../repositories';

interface RegisterFreightUseCaseRequest {
  baseValue: number;
  perKmValue: number;
  maxDistance: number;
  otherValues: Record<string, number>;
  companyId?: string;
}

type RegisterFreightUseCaseResponse = Either<
  null,
  {
    freight: Freight;
  }
>;

@Injectable()
export class RegisterFreightUseCase {
  constructor(private freightsRepository: FreightsRepository) {}

  async execute({
    baseValue,
    maxDistance,
    otherValues,
    perKmValue,
    companyId,
  }: RegisterFreightUseCaseRequest): Promise<RegisterFreightUseCaseResponse> {
    const values = Object.keys(otherValues).reduce((acc, key) => {
      return {
        ...acc,
        [key]: new Amount({ amount: otherValues[key] }),
      };
    }, {});

    const freight = Freight.create({
      maxDistance,
      otherValues: values,
      baseValue: new Amount({ amount: baseValue }),
      perKmValue: new Amount({ amount: perKmValue }),
      companyId: resolveValue(
        companyId,
        null,
        (value) => new UniqueEntityID(value),
      ),
    });

    await this.freightsRepository.create(freight);

    return right({
      freight,
    });
  }
}
