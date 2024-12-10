import { Either, left, right } from '@/core/either';
import { Amount } from '@/core/entities/amount';
import { UniqueEntityID } from '@/core/entities/unique-entity-id';
import {
  ResourceNotFoundError,
  UserWithoutPermissionError,
} from '@/core/errors';
import { Freight } from '@/domain/enterprise/entities';
import { resolveValue } from '@/utils/resolve-value';
import { Injectable } from '@nestjs/common';

import {
  CompaniesRepository,
  FreightsRepository,
  UsersRepository,
} from '../../repositories';

interface RegisterFreightUseCaseRequest {
  baseValue: number;
  perKmValue: number;
  maxDistance: number;
  otherValues: Record<string, number>;
  companyId?: string;
  createdBy: string;
}

type RegisterFreightUseCaseResponse = Either<
  ResourceNotFoundError | UserWithoutPermissionError,
  {
    freight: Freight;
  }
>;

@Injectable()
export class RegisterFreightUseCase {
  constructor(
    private freightsRepository: FreightsRepository,
    private usersRepository: UsersRepository,
    private companiesRepository: CompaniesRepository,
  ) {}

  async execute({
    baseValue,
    maxDistance,
    otherValues,
    perKmValue,
    companyId,
    createdBy,
  }: RegisterFreightUseCaseRequest): Promise<RegisterFreightUseCaseResponse> {
    const user = await this.usersRepository.findById(createdBy);

    if (!user) {
      return left(new ResourceNotFoundError('created_by', createdBy));
    }

    if (companyId) {
      const company = await this.companiesRepository.findById(companyId);

      if (!company) {
        return left(new ResourceNotFoundError('company_id', companyId));
      }

      if (!user.isAdmin && !user.companyId?.equals(company.id)) {
        return left(new UserWithoutPermissionError());
      }
    } else {
      if (!user.isAdmin) {
        return left(new UserWithoutPermissionError());
      }
    }

    const values = Object.keys(otherValues).reduce((acc, key) => {
      return {
        ...acc,
        [key]: new Amount({ amount: otherValues[key] }),
      };
    }, {});

    let freight: Freight | null = null;

    freight = await this.freightsRepository.findByCompanyId(companyId);

    if (freight) {
      freight.update({
        maxDistance,
        otherValues: values,
        baseValue: new Amount({ amount: baseValue }),
        perKmValue: new Amount({ amount: perKmValue }),
      });

      await this.freightsRepository.save(freight);
    } else {
      freight = Freight.create({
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
    }

    return right({
      freight,
    });
  }
}
