import { Either, left, right } from '@/core/either';
import {
  ResourceNotFoundError,
  UserWithoutPermissionError,
} from '@/core/errors';
import { Freight } from '@/domain/enterprise/entities';
import { Injectable } from '@nestjs/common';

import { FreightsRepository, UsersRepository } from '../../repositories';

interface DeleteFreightUseCaseRequest {
  freightId: string;
  userId: string;
}

type DeleteFreightUseCaseResponse = Either<
  ResourceNotFoundError | UserWithoutPermissionError,
  {
    freight: Freight;
  }
>;

@Injectable()
export class DeleteFreightUseCase {
  constructor(
    private freightsRepository: FreightsRepository,
    private usersRepository: UsersRepository,
  ) {}

  async execute({
    freightId,
    userId,
  }: DeleteFreightUseCaseRequest): Promise<DeleteFreightUseCaseResponse> {
    const freight = await this.freightsRepository.findById(freightId);

    if (!freight) {
      return left(new ResourceNotFoundError('id', freightId));
    }

    const user = await this.usersRepository.findById(userId);

    if (!user) {
      return left(new ResourceNotFoundError('userId', userId));
    }

    if (
      !user.isAdmin &&
      user.companyId?.toString() !== freight.get('companyId')?.toString()
    ) {
      return left(new UserWithoutPermissionError());
    }

    await this.freightsRepository.delete(freight);

    return right({
      freight,
    });
  }
}
