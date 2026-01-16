import { OrderSort } from '@/domain/application/repositories';
import { GetClientOrdersUseCase } from '@/domain/application/use-cases';
import { Roles } from '@/infra/auth/roles';
import { CurrentUser, UserPayload } from '@/infra/http/decorators';
import { SearchParams, SearchParamsType } from '@/infra/http/decorators';
import { Controller, Get, Query } from '@nestjs/common';
import { z } from 'zod';

enum ClientOrderFilters {
  status = 'status',
  display_id = 'displayId',
  start_date = 'startDate',
  end_date = 'endDate',
}

const companyIdSchema = z.string().uuid().optional();

@Controller('/client/orders')
@Roles(['user'])
export class GetClientOrdersController {
  constructor(private getClientOrders: GetClientOrdersUseCase) {}

  @Get()
  async handle(
    @CurrentUser() user: UserPayload,
    @SearchParams({
      filterKeys: ClientOrderFilters,
      sortKeys: OrderSort,
    })
    {
      limit,
      page,
      filter,
      sort,
    }: SearchParamsType<ClientOrderFilters, OrderSort>,
    @Query('company_id') companyId?: string,
  ) {
    const validatedCompanyId = companyId
      ? companyIdSchema.parse(companyId)
      : undefined;

    const orders = await this.getClientOrders.execute({
      clientId: user.sub,
      companyId: validatedCompanyId,
      limit,
      page,
      filter,
      sort,
    });

    if (orders.isLeft()) {
      throw orders.value;
    }

    return orders.value;
  }
}
