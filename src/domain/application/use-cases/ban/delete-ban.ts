import { Injectable } from '@nestjs/common';

import { Either, left, right } from '@/core/either';
import { Ban } from '@/domain/enterprise/entities';

import { BansRepository } from '../../repositories';

import { ResourceNotFoundError } from '@/core/errors';

interface DeleteBanUseCaseRequest {
  banId: string;
}

type DeleteBanUseCaseResponse = Either<
  ResourceNotFoundError,
  {
    ban: Ban;
  }
>;

@Injectable()
export class DeleteBanUseCase {
  constructor(private bansRepository: BansRepository) {}

  async execute({
    banId,
  }: DeleteBanUseCaseRequest): Promise<DeleteBanUseCaseResponse> {
    const ban = await this.bansRepository.findById(banId);

    if (!ban) {
      return left(new ResourceNotFoundError('id', banId));
    }

    await this.bansRepository.delete(ban);

    return right({
      ban,
    });
  }
}
