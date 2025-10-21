import { GetCouponByIdUseCase } from '@/domain/application/use-cases';
import { Roles } from '@/infra/auth/roles';
import { CurrentUser, UserPayload } from '@/infra/http/decorators';
import { Controller, Get, Param } from '@nestjs/common';

@Controller('/coupons/:id')
@Roles(['admin', 'employee'])
export class GetCouponByIdController {
  constructor(private getCouponById: GetCouponByIdUseCase) {}

  @Get()
  async handle(
    @Param('id') id: string,
    @CurrentUser() user: UserPayload,
  ) {
    const result = await this.getCouponById.execute({
      id,
      userId: user.sub,
    });

    if (result.isLeft()) {
      throw result.value;
    }

    return result.value.coupon;
  }
}
