import { Body, Controller, Post, UsePipes } from '@nestjs/common';
import { z } from 'zod';

import { AuthenticateByCodeCodeUseCase } from '@/domain/application/use-cases';
import { AppError } from '@/core/errors/app-error';

import { ZodValidationPipe } from '@/infra/http/pipes/zod-validation-pipe';
import { Public } from '@/infra/auth/public';

const authenticateBodySchema = z.object({
  email: z.string().email(),
  code: z.string(),
});

type AuthenticateBodySchema = z.infer<typeof authenticateBodySchema>;

@Controller('/sessions/code')
@Public()
export class AuthenticateCodeController {
  constructor(private authenticateUser: AuthenticateByCodeCodeUseCase) {}

  @Post()
  @UsePipes(new ZodValidationPipe(authenticateBodySchema))
  async handle(@Body() body: AuthenticateBodySchema) {
    const { email, code } = body;

    const result = await this.authenticateUser.execute({
      email,
      code,
    });

    if (result.isLeft()) {
      const error = result.value;

      if (error instanceof AppError) {
        throw error;
      }

      throw error;
    }

    const { accessToken, refreshToken, user } = result.value;

    return {
      access_token: accessToken,
      refresh_token: refreshToken,
      user,
    };
  }
}
