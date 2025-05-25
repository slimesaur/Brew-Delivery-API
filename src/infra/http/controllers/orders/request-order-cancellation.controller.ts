import { RequestOrderCancellationUseCase } from '@/domain/application/use-cases';
import { Roles } from '@/infra/auth/roles';
import { CurrentUser, UserPayload } from '@/infra/http/decorators';
import { ZodValidationPipe } from '@/infra/http/pipes';
import { Body, Controller, Param, Post } from '@nestjs/common';
import { z } from 'zod';

const bodySchema = z.object({
  reason: z.string(),
  cancellationCode: z.string(),
});

const bodyValidationPipe = new ZodValidationPipe(bodySchema);

type BodySchema = z.infer<typeof bodySchema>;

@Controller('/orders/:id/cancel')
@Roles(['admin', 'employee'])
export class RequestOrderCancellationController {
  constructor(private useCase: RequestOrderCancellationUseCase) {}

  @Post()
  async handle(
    @Body(bodyValidationPipe) body: BodySchema,
    @CurrentUser() user: UserPayload,
    @Param('id') id: string,
  ) {
    const result = await this.useCase.execute({
      orderId: id,
      userId: user.sub,
      reason: body,
    });

    if (result.isLeft()) {
      throw result.value;
    }

    return;
  }
}
