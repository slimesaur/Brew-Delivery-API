import { AcceptDisputeUseCase } from '@/domain/application/use-cases';
import { Roles } from '@/infra/auth/roles';
import { CurrentUser, UserPayload } from '@/infra/http/decorators';
import { Body, Controller, Param, Post } from '@nestjs/common';

@Controller('/orders/:id/disputes/:disputeId/accept')
@Roles(['admin', 'employee'])
export class AcceptDisputeController {
  constructor(private useCase: AcceptDisputeUseCase) {}

  @Post()
  async handle(
    @CurrentUser() user: UserPayload,
    @Param('id') id: string,
    @Param('disputeId') disputeId: string,
    @Body() data: any,
  ) {
    const result = await this.useCase.execute({
      orderId: id,
      disputeId,
      userId: user.sub,
      data,
    });

    if (result.isLeft()) {
      throw result.value;
    }

    return;
  }
}
