import { Either, left, right } from '@/core/either';
import { Amount } from '@/core/entities/amount';
import {
  ResourceNotFoundError,
  UserWithoutPermissionError,
} from '@/core/errors';
import { Freight } from '@/domain/enterprise/entities';
import { Injectable } from '@nestjs/common';

import { FreightsRepository, UsersRepository } from '../../repositories';

interface EditFreightUseCaseRequest {
  freightId: string;
  baseValue?: number;
  perKmValue?: number;
  maxDistance?: number;
  otherValues?: Record<string, number>;
  updatedBy: string;
}

type EditFreightUseCaseResponse = Either<
  ResourceNotFoundError | UserWithoutPermissionError,
  {
    freight: Freight;
  }
>;

@Injectable()
export class EditFreightUseCase {
  constructor(
    private freightsRepository: FreightsRepository,
    private usersRepository: UsersRepository,
  ) {}

  async execute({
    freightId,
    baseValue,
    maxDistance,
    otherValues,
    perKmValue,
    updatedBy,
  }: EditFreightUseCaseRequest): Promise<EditFreightUseCaseResponse> {
    const freight = await this.freightsRepository.findById(freightId);

    if (!freight) {
      return left(new ResourceNotFoundError('id', freightId));
    }

    const user = await this.usersRepository.findById(updatedBy);

    if (!user) {
      return left(new ResourceNotFoundError('updated_by', updatedBy));
    }

    if (
      !user.isAdmin &&
      user.companyId?.toString() !== freight.get('companyId')?.toString()
    ) {
      return left(new UserWithoutPermissionError());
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
