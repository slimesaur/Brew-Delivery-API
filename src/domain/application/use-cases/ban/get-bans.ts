import { Either, right } from '@/core/either';
import { PaginationParams } from '@/core/repositories/pagination-params';
import { Injectable } from '@nestjs/common';

import {
  BansRepository,
  PaginatedBanResult,
  PaginationBanParams,
} from '../../repositories';

type GetBansUseCaseResponse = Either<null, PaginatedBanResult>;

@Injectable()
export class GetBansUseCase {
  constructor(private bansRepository: BansRepository) {}

  async execute(params?: PaginationBanParams): Promise<GetBansUseCaseResponse> {
    const pagination = new PaginationParams(params);

    const bans = await this.bansRepository.findMany(pagination);

    return right(bans);
  }
}
