import { Either, left, right } from '@/core/either';
import { ResourceNotFoundError } from '@/core/errors';
import { Freight } from '@/domain/enterprise/entities';
import { Injectable } from '@nestjs/common';

import { FreightsRepository } from '../../repositories';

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
