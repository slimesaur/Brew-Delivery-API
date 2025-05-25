import { RejectDisputeUseCase } from '@/domain/application/use-cases';
import { Roles } from '@/infra/auth/roles';
import { CurrentUser, UserPayload } from '@/infra/http/decorators';
import { ZodValidationPipe } from '@/infra/http/pipes';
import { Body, Controller, Param, Post } from '@nestjs/common';
import { z } from 'zod';

const bodySchema = z.object({
  reason: z.string(),
});

const bodyValidationPipe = new ZodValidationPipe(bodySchema);

type BodySchema = z.infer<typeof bodySchema>;

@Controller('/orders/:id/disputes/:disputeId/reject')
@Roles(['admin', 'employee'])
export class RejectDisputeController {
  constructor(private useCase: RejectDisputeUseCase) {}

  @Post()
  async handle(
    @CurrentUser() user: UserPayload,
    @Body(bodyValidationPipe) body: BodySchema,
    @Param('id') id: string,
    @Param('disputeId') disputeId: string,
  ) {
    const { reason } = body;

    const result = await this.useCase.execute({
      orderId: id,
      disputeId,
      userId: user.sub,
      reason,
    });

    if (result.isLeft()) {
      throw result.value;
    }

    return;
  }
}
