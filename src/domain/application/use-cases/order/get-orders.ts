import { Either, right } from '@/core/either';
import { PaginationParams } from '@/core/repositories/pagination-params';
import { Injectable } from '@nestjs/common';

import {
  OrdersRepository,
  PaginatedOrderResult,
  PaginationOrderParams,
} from '../../repositories';

type GetOrdersUseCaseResponse = Either<null, PaginatedOrderResult>;

@Injectable()
export class GetOrdersUseCase {
  constructor(private ordersRepository: OrdersRepository) {}

  async execute(
    params?: PaginationOrderParams,
  ): Promise<GetOrdersUseCaseResponse> {
    const pagination = new PaginationParams(params);

    const orders = await this.ordersRepository.findMany(pagination);

    return right(orders);
  }
}
