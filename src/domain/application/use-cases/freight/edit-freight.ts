import { Injectable } from '@nestjs/common';

import { Either, left, right } from '@/core/either';
import { Freight } from '@/domain/enterprise/entities';

import { FreightsRepository } from '../../repositories';

import { ResourceNotFoundError } from '@/core/errors';
import { Amount } from '@/core/entities/amount';

interface EditFreightUseCaseRequest {
  freightId: string;
  baseValue?: number;
  perKmValue?: number;
  maxDistance?: number;
  otherValues?: Record<string, number>;
}

type EditFreightUseCaseResponse = Either<
  ResourceNotFoundError,
  {
    freight: Freight;
  }
>;

@Injectable()
export class EditFreightUseCase {
  constructor(private freightsRepository: FreightsRepository) {}

  async execute({
    freightId,
    baseValue,
    maxDistance,
    otherValues,
    perKmValue,
  }: EditFreightUseCaseRequest): Promise<EditFreightUseCaseResponse> {
    const freight = await this.freightsRepository.findById(freightId);

    if (!freight) {
      return left(new ResourceNotFoundError('id', freightId));
    }

    const values = otherValues
      ? Object.keys(otherValues).reduce((acc, key) => {
          return {
            ...acc,
            [key]: new Amount({ amount: otherValues[key] }),
          };
        }, {})
      : freight.get('otherValues');

    freight.update({
      maxDistance,
      otherValues: values,
      baseValue: baseValue
        ? new Amount({ amount: baseValue })
        : freight.get('baseValue'),
      perKmValue: perKmValue
        ? new Amount({ amount: perKmValue })
        : freight.get('perKmValue'),
    });

    await this.freightsRepository.save(freight);

    return right({
      freight,
    });
  }
}
