import { Body, Controller, HttpCode, Post } from '@nestjs/common';
import { z } from 'zod';

import { ZodValidationPipe } from '@/infra/http/pipes/zod-validation-pipe';
import { RegisterBanUseCase } from '@/domain/application/use-cases';

import { CurrentUser } from '@/infra/auth/current-user-decorator';
import { UserPayload } from '@/infra/auth/jwt.strategy';
import { Roles } from '@/infra/auth/roles';

const bodySchema = z.object({
  type: z.enum(['EMAIL', 'PHONE', 'DOCUMENT']),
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

    await this.registerBan.execute({
      type,
      value,
      createdBy: user.sub,
    });
  }
}
