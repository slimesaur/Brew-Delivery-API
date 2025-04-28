import { Either, right } from '@/core/either';
import { PaginationParams } from '@/core/repositories/pagination-params';
import { Injectable } from '@nestjs/common';

import {
  OrderEventsRepository,
  PaginatedOrderEventResult,
  PaginationOrderParams,
} from '../../repositories';

type GetOrderEventsUseCaseResponse = Either<null, PaginatedOrderEventResult>;

@Injectable()
export class GetOrderEventsUseCase {
  constructor(private orderEventsRepository: OrderEventsRepository) {}

  async execute(
    params?: PaginationOrderParams,
  ): Promise<GetOrderEventsUseCaseResponse> {
    const pagination = new PaginationParams(params);

    const orderEvents = await this.orderEventsRepository.findMany(pagination);

    return right(orderEvents);
  }
}
