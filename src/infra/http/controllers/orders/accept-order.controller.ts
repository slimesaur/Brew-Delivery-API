import { AcceptOrderUseCase } from '@/domain/application/use-cases';
import { Roles } from '@/infra/auth/roles';
import { CurrentUser, UserPayload } from '@/infra/http/decorators';
import { Controller, Param, Post } from '@nestjs/common';

@Controller('/orders/:id/accept')
@Roles(['admin', 'employee'])
export class AcceptOrderController {
  constructor(private acceptOrder: AcceptOrderUseCase) {}

  @Post()
  async handle(@CurrentUser() user: UserPayload, @Param('id') id: string) {
    const orders = await this.acceptOrder.execute({
      orderId: id,
      userId: user.sub,
    });

    if (orders.isLeft()) {
      throw orders.value;
    }

    return orders.value.order;
  }
}
