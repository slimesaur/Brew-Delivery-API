import { Body, Controller, Post, UsePipes } from '@nestjs/common';
import { z } from 'zod';

import { AppError } from '@/core/errors/app-error';
import { AuthenticateUserByPasswordUseCase } from '@/domain/application/use-cases';

import { Public } from '@/infra/auth/public';
import { ZodValidationPipe } from '@/infra/http/pipes/zod-validation-pipe';

const authenticateBodySchema = z.object({
  email: z.string().email(),
  password: z.string(),
});

type AuthenticateBodySchema = z.infer<typeof authenticateBodySchema>;

@Controller('/sessions/password')
@Public()
export class AuthenticatePasswordController {
  constructor(private authenticateUser: AuthenticateUserByPasswordUseCase) {}

  @Post()
  @UsePipes(new ZodValidationPipe(authenticateBodySchema))
  async handle(@Body() body: AuthenticateBodySchema) {
    const { email, password } = body;

    const result = await this.authenticateUser.execute({
      email,
      password,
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
