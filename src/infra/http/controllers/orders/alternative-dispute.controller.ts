import { AlternativeDisputeUseCase } from '@/domain/application/use-cases';
import { Roles } from '@/infra/auth/roles';
import { CurrentUser, UserPayload } from '@/infra/http/decorators';
import { ZodValidationPipe } from '@/infra/http/pipes';
import { Body, Controller, Param, Post } from '@nestjs/common';
import { z } from 'zod';

const bodySchema = z.object({
  dispute_id: z.string(),
  alternative_id: z.string(),
  data: z.any(),
});

const bodyValidationPipe = new ZodValidationPipe(bodySchema);

type BodySchema = z.infer<typeof bodySchema>;

@Controller('/orders/:id/alternative')
@Roles(['admin', 'employee'])
export class AlternativeDisputeController {
  constructor(private useCase: AlternativeDisputeUseCase) {}

  @Post()
  async handle(
    @Body(bodyValidationPipe) body: BodySchema,
    @CurrentUser() user: UserPayload,
    @Param('id') id: string,
  ) {
    const { alternative_id, dispute_id, data } = body;
    const orders = await this.useCase.execute({
      orderId: id,
      userId: user.sub,
      alternativeId: alternative_id,
      disputeId: dispute_id,
      data,
    });

    if (orders.isLeft()) {
      throw orders.value;
    }

    return orders.value;
  }
}
