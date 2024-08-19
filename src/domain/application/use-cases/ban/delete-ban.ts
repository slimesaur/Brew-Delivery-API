import { Injectable } from '@nestjs/common';

import { Either, left, right } from '@/core/either';
import { Ban } from '@/domain/enterprise/entities';

import { BansRepository } from '../../repositories';

import { ResourceNotFoundError } from '@/core/errors';

interface DeleteBanUseCaseRequest {
  banId?: string;
  banValue?: string;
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
    banValue,
  }: DeleteBanUseCaseRequest): Promise<DeleteBanUseCaseResponse> {
    let ban: Ban | null = null;

    if (banId) {
      ban = await this.bansRepository.findById(banId);
    } else if (banValue) {
      ban = await this.bansRepository.findByValue(banValue);
    }

    if (!ban) {
      if (banId) {
        return left(new ResourceNotFoundError('id', banId));
      } else if (banValue) {
        return left(new ResourceNotFoundError('value', banValue));
      }

      return left(new ResourceNotFoundError('', ''));
    }

    await this.bansRepository.delete(ban);

    return right({
      ban,
    });
  }
}
