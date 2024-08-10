import {
  BadRequestException,
  Body,
  Controller,
  Post,
  UnauthorizedException,
  UsePipes,
} from '@nestjs/common';
import { ZodValidationPipe } from '@/infra/http/pipes/zod-validation-pipe';
import { z } from 'zod';

import { AuthenticateByCodeCodeUseCase } from '@/domain/application/use-cases';
import { Public } from '@/infra/auth/public';
import { WrongCredentialsError } from '@/core/errors';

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

      switch (error.constructor) {
        case WrongCredentialsError:
          throw new UnauthorizedException(error.message);
        default:
          throw new BadRequestException(error.message);
      }
    }

    const { accessToken } = result.value;

    return {
      access_token: accessToken,
    };
  }
}
