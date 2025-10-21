import { ToggleCouponUseCase } from '@/domain/application/use-cases';
import { Roles } from '@/infra/auth/roles';
import { CurrentUser, UserPayload } from '@/infra/http/decorators';
import { Controller, Param, Post } from '@nestjs/common';

@Controller('/coupons/:id/toggle')
@Roles(['admin', 'employee'])
export class ToggleCouponController {
  constructor(private toggleCoupon: ToggleCouponUseCase) {}

  @Post()
  async handle(
    @Param('id') id: string,
    @CurrentUser() user: UserPayload,
  ) {
    const result = await this.toggleCoupon.execute({
      id,
      userId: user.sub,
    });

    if (result.isLeft()) {
      throw result.value;
    }

    return result.value.coupon;
  }
}
