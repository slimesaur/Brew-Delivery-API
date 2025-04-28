import { UpdateOrderLineUseCase } from '@/domain/application/use-cases';
import { Roles } from '@/infra/auth/roles';
import { CurrentUser, UserPayload } from '@/infra/http/decorators';
import { Body, Controller, Param, Post } from '@nestjs/common';

@Controller('/orders/:id/order-lines/:line_id')
@Roles(['admin', 'employee'])
export class UpdateOrderLineController {
  constructor(private useCase: UpdateOrderLineUseCase) {}

  @Post()
  async handle(
    @CurrentUser() user: UserPayload,
    @Param('id') id: string,
    @Param('line_id') line_id: string,
    @Body() body: any,
  ) {
    const orders = await this.useCase.execute({
      orderId: id,
      lineId: line_id,
      userId: user.sub,
      data: body,
    });

    if (orders.isLeft()) {
      throw orders.value;
    }

    return orders.value;
  }
}
