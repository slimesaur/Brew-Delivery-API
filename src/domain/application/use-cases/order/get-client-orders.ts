import { Either, right } from '@/core/either';
import { PaginationParams } from '@/core/repositories/pagination-params';
import { Injectable } from '@nestjs/common';

import {
  OrdersRepository,
  PaginatedOrderResult,
  PaginationOrderParams,
} from '../../repositories';

interface GetClientOrdersUseCaseRequest {
  clientId: string;
  companyId?: string;
  page?: number;
  limit?: number;
  filter?: Partial<
    Record<
      string,
      string | number | boolean | null | (string | number | boolean | null)[]
    >
  >;
  sort?: Partial<Record<string, string>>;
}

type GetClientOrdersUseCaseResponse = Either<null, PaginatedOrderResult>;

@Injectable()
export class GetClientOrdersUseCase {
  constructor(private ordersRepository: OrdersRepository) {}

  async execute(
    request: GetClientOrdersUseCaseRequest,
  ): Promise<GetClientOrdersUseCaseResponse> {
    const { clientId, companyId, page, limit, filter, sort } = request;

    const params: PaginationOrderParams = {
      page,
      limit,
      company: companyId,
      filter: {
        ...filter,
        clientId,
      },
      sort,
    };

    const pagination = new PaginationParams(params);
    const orders = await this.ordersRepository.findMany(pagination);

    return right(orders);
  }
}
