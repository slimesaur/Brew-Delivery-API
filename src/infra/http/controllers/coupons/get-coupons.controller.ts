import {
  CouponFilters,
  CouponSort,
} from '@/domain/application/repositories/coupons-repository';
import { GetCouponsUseCase } from '@/domain/application/use-cases';
import { Roles } from '@/infra/auth/roles';
import {
  CurrentUser,
  SearchParams,
  SearchParamsType,
  UserPayload,
} from '@/infra/http/decorators';
import { Controller, Get } from '@nestjs/common';

@Controller('/coupons')
@Roles(['admin', 'employee'])
export class GetCouponsController {
  constructor(private getCoupons: GetCouponsUseCase) {}

  @Get()
  async handle(
    @SearchParams({
      filterKeys: CouponFilters,
      sortKeys: CouponSort,
    })
    {
      limit,
      page,
      search,
      filter,
      sort,
    }: SearchParamsType<CouponFilters, CouponSort>,
    @CurrentUser() user: UserPayload,
  ) {
    const result = await this.getCoupons.execute({
      limit,
      page,
      search,
      filter,
      sort,
      userId: user.sub,
    });

    if (result.isLeft()) {
      throw result.value;
    }

    return result.value;
  }
}
