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

import { AuthenticateRequestCodeUseCase } from '@/domain/application/use-cases';
import { Public } from '@/infra/auth/public';
import { WrongCredentialsError } from '@/core/errors';

const authenticateBodySchema = z.object({
  email: z.string().email(),
  mode: z.enum(['email', 'sms']),
});

type AuthenticateBodySchema = z.infer<typeof authenticateBodySchema>;

@Controller('/sessions/request-code')
@Public()
export class AuthenticateRequestCodeController {
  constructor(private authenticateUser: AuthenticateRequestCodeUseCase) {}

  @Post()
  @UsePipes(new ZodValidationPipe(authenticateBodySchema))
  async handle(@Body() body: AuthenticateBodySchema) {
    const { email, mode } = body;

    const result = await this.authenticateUser.execute({
      email,
      mode,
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
  }
}
