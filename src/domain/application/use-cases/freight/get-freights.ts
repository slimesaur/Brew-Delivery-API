import { Either, right } from '@/core/either';
import { PaginationParams } from '@/core/repositories/pagination-params';
import { Injectable } from '@nestjs/common';

import {
  FreightsRepository,
  PaginatedFreightResult,
  PaginationFreightParams,
} from '../../repositories';

type GetFreightsUseCaseResponse = Either<null, PaginatedFreightResult>;

@Injectable()
export class GetFreightsUseCase {
  constructor(private freightsRepository: FreightsRepository) {}

  async execute(
    params?: PaginationFreightParams,
  ): Promise<GetFreightsUseCaseResponse> {
    const pagination = new PaginationParams(params);

    const freights = await this.freightsRepository.findMany(pagination);

    return right(freights);
  }
}
