import { RejectDisputeUseCase } from '@/domain/application/use-cases';
import { Roles } from '@/infra/auth/roles';
import { CurrentUser, UserPayload } from '@/infra/http/decorators';
import { Controller, Param, Post } from '@nestjs/common';

@Controller('/orders/:id/disputes/:disputeId/reject')
@Roles(['admin', 'employee'])
export class RejectDisputeController {
  constructor(private useCase: RejectDisputeUseCase) {}

  @Post()
  async handle(
    @CurrentUser() user: UserPayload,
    @Param('id') id: string,
    @Param('disputeId') disputeId: string,
  ) {
    const result = await this.useCase.execute({
      orderId: id,
      disputeId,
      userId: user.sub,
    });

    if (result.isLeft()) {
      throw result.value;
    }

    return;
  }
}
