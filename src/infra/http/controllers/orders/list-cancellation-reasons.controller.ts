import { ListCancellationReasonsUseCase } from '@/domain/application/use-cases';
import { Roles } from '@/infra/auth/roles';
import { CurrentUser, UserPayload } from '@/infra/http/decorators';
import { Controller, Param, Get } from '@nestjs/common';

@Controller('/orders/:id/cancellation-reasons')
@Roles(['admin', 'employee'])
export class ListCancellationReasonsController {
  constructor(private useCase: ListCancellationReasonsUseCase) {}

  @Get()
  async handle(@CurrentUser() user: UserPayload, @Param('id') id: string) {
    const result = await this.useCase.execute({
      orderId: id,
      userId: user.sub,
    });

    if (result.isLeft()) {
      throw result.value;
    }

    console.log(
      result.value.reasons,
      'reasons',
      Array.isArray(result.value.reasons),
    );

    return result.value.reasons;
  }
}
