import { Injectable } from '@nestjs/common';

import { Either, left, right } from '@/core/either';
import { Freight } from '@/domain/enterprise/entities';

import { FreightsRepository } from '../../repositories';

import { ResourceNotFoundError } from '@/core/errors';

interface DeleteFreightUseCaseRequest {
  freightId: string;
}

type DeleteFreightUseCaseResponse = Either<
  ResourceNotFoundError,
  {
    freight: Freight;
  }
>;

@Injectable()
export class DeleteFreightUseCase {
  constructor(private freightsRepository: FreightsRepository) {}

  async execute({
    freightId,
  }: DeleteFreightUseCaseRequest): Promise<DeleteFreightUseCaseResponse> {
    const freight = await this.freightsRepository.findById(freightId);

    if (!freight) {
      return left(new ResourceNotFoundError('id', freightId));
    }

    await this.freightsRepository.delete(freight);

    return right({
      freight,
    });
  }
}
