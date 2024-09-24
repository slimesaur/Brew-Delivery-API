import { Body, Controller, Post, UsePipes } from '@nestjs/common';
import { z } from 'zod';

import { AuthenticateRefreshTokenUseCase } from '@/domain/application/use-cases';
import { AppError } from '@/core/errors/app-error';

import { ZodValidationPipe } from '@/infra/http/pipes/zod-validation-pipe';
import { Public } from '@/infra/auth/public';

const authenticateBodySchema = z.object({
  access_token: z.string(),
  refresh_token: z.string(),
});

type AuthenticateBodySchema = z.infer<typeof authenticateBodySchema>;

@Controller('/sessions/refresh-token')
@Public()
export class AuthenticateRefreshTokenController {
  constructor(private authenticateUser: AuthenticateRefreshTokenUseCase) {}

  @Post()
  @UsePipes(new ZodValidationPipe(authenticateBodySchema))
  async handle(@Body() body: AuthenticateBodySchema) {
    const { access_token, refresh_token } = body;

    const result = await this.authenticateUser.execute({
      accessToken: access_token,
      refreshToken: refresh_token,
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
