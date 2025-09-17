import {
  OrderEventFilters,
  OrderEventSort,
} from '@/domain/application/repositories';
import { GetOrderEventsUseCase } from '@/domain/application/use-cases';
import { Roles } from '@/infra/auth/roles';
import { CurrentUser, UserPayload } from '@/infra/http/decorators';
import { SearchParams, SearchParamsType } from '@/infra/http/decorators';
import { Controller, Get } from '@nestjs/common';

@Controller('/order-events')
@Roles(['admin', 'employee'])
export class GetOrderEventsController {
  constructor(private useCase: GetOrderEventsUseCase) {}

  @Get()
  async handle(
    @CurrentUser() user: UserPayload,
    @SearchParams({
      filterKeys: OrderEventFilters,
      sortKeys: OrderEventSort,
    })
    {
      limit,
      page,
      search,
      filter,
      sort,
    }: SearchParamsType<OrderEventFilters, OrderEventSort>,
  ) {
    const orders = await this.useCase.execute({
      limit,
      page,
      company: user.company_id,
      filter,
      search,
      sort,
    });

    if (orders.isLeft()) {
      throw orders.value;
    }

    return orders.value;
  }
}
