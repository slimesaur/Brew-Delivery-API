import { Body, Controller, Param, Patch } from '@nestjs/common';
import { z } from 'zod';

import { ZodValidationPipe } from '@/infra/http/pipes/zod-validation-pipe';
import { EditUserUseCase } from '@/domain/application/use-cases';

import { CurrentUser } from '@/infra/auth/current-user-decorator';
import { UserPayload } from '@/infra/auth/jwt.strategy';
import { AppError } from '@/core/errors/app-error';

const editAccountBodySchema = z.object({
  name: z.string().optional(),
  email: z.string().email().optional(),
  password: z.string().optional(),
  phone: z.string().optional(),
  document: z.string().optional(),
  company_id: z.string().optional().nullable(),
  is_admin: z.boolean().optional(),
  is_blocked: z.boolean().optional(),
});

const bodyValidationPipe = new ZodValidationPipe(editAccountBodySchema);

type EditAccountBodySchema = z.infer<typeof editAccountBodySchema>;

@Controller('/accounts/:id')
export class EditAccountController {
  constructor(private editUser: EditUserUseCase) {}

  @Patch()
  async handle(
    @Body(bodyValidationPipe) body: EditAccountBodySchema,
    @CurrentUser() user: UserPayload,
    @Param('id') id: string,
  ) {
    const {
      name,
      email,
      password,
      phone,
      document,
      company_id,
      is_admin,
      is_blocked,
    } = body;

    const result = await this.editUser.execute({
      userId: id,
      updatedBy: user.sub,
      name,
      email,
      password,
      phone,
      document,
      companyId: company_id,
      isAdmin: is_admin,
      isBlocked: is_blocked,
    });

    if (result.isLeft()) {
      const error = result.value;

      if (error instanceof AppError) {
        throw error;
      }

      throw error;
    }

    return result.value.user;
  }
}
