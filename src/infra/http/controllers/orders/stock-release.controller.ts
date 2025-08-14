import { StockReleaseUseCase } from '@/domain/application/use-cases';
import { Roles } from '@/infra/auth/roles';
import { CurrentUser, UserPayload } from '@/infra/http/decorators';
import { Controller, Param, Post } from '@nestjs/common';

@Controller('/orders/:id/stock-release')
@Roles(['admin', 'employee'])
export class StockReleaseController {
  constructor(private useCase: StockReleaseUseCase) {}

  @Post()
  async handle(@CurrentUser() user: UserPayload, @Param('id') id: string) {
    const result = await this.useCase.execute({
      orderId: id,
      userId: user.sub,
    });

    if (result.isLeft()) {
      throw result.value;
    }

    return result.value.order;
  }
}
