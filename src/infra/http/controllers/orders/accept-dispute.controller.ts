import { AcceptDisputeUseCase } from '@/domain/application/use-cases';
import { Roles } from '@/infra/auth/roles';
import { CurrentUser, UserPayload } from '@/infra/http/decorators';
import { ZodValidationPipe } from '@/infra/http/pipes';
import { Body, Controller, Param, Post } from '@nestjs/common';
import { z } from 'zod';

const bodySchema = z.any();

const bodyValidationPipe = new ZodValidationPipe(bodySchema);

type BodySchema = z.infer<typeof bodySchema>;

@Controller('/orders/:id/disputes/:disputeId/accept')
@Roles(['admin', 'employee'])
export class AcceptDisputeController {
  constructor(private useCase: AcceptDisputeUseCase) {}

  @Post()
  async handle(
    @CurrentUser() user: UserPayload,
    @Param('id') id: string,
    @Param('disputeId') disputeId: string,
    @Body(bodyValidationPipe) body: BodySchema,
  ) {
    const result = await this.useCase.execute({
      orderId: id,
      disputeId,
      userId: user.sub,
      data: body,
    });

    if (result.isLeft()) {
      throw result.value;
    }

    return;
  }
}
