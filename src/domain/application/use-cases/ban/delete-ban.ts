import { Either, left, right } from '@/core/either';
import { ResourceNotFoundError } from '@/core/errors';
import { Ban } from '@/domain/enterprise/entities';
import { Injectable } from '@nestjs/common';

import { BansRepository } from '../../repositories';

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
