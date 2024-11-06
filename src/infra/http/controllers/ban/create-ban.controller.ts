import { RegisterBanUseCase } from '@/domain/application/use-cases';
import { Roles } from '@/infra/auth/roles';
import { CurrentUser, UserPayload } from '@/infra/http/decorators';
import { ZodValidationPipe } from '@/infra/http/pipes/zod-validation-pipe';
import { Body, Controller, HttpCode, Post } from '@nestjs/common';
import { z } from 'zod';

const bodySchema = z.object({
  type: z
    .enum(['EMAIL', 'PHONE', 'DOCUMENT', 'email', 'phone', 'document'])
    .transform(
      (value) => value.toUpperCase() as 'EMAIL' | 'PHONE' | 'DOCUMENT',
    ),
  value: z.string(),
});

const bodyValidationPipe = new ZodValidationPipe(bodySchema);

type BodySchema = z.infer<typeof bodySchema>;

@Controller('/bans')
@Roles(['admin'])
export class CreateBanController {
  constructor(private registerBan: RegisterBanUseCase) {}

  @Post()
  @HttpCode(201)
  async handle(
    @Body(bodyValidationPipe) body: BodySchema,
    @CurrentUser() user: UserPayload,
  ) {
    const { type, value } = body;

    const result = await this.registerBan.execute({
      type,
      value,
      createdBy: user.sub,
    });

    if (result.isLeft()) {
      throw result.value;
    }
  }
}
