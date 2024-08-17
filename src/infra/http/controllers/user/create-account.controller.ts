import {
  BadRequestException,
  Body,
  ConflictException,
  Controller,
  HttpCode,
  Post,
  Request,
} from '@nestjs/common';
import { z } from 'zod';

import { ZodValidationPipe } from '@/infra/http/pipes/zod-validation-pipe';
import { RegisterUserUseCase } from '@/domain/application/use-cases';
import { AlreadyExistsError } from '@/core/errors';

import { Public } from '@/infra/auth/public';
import { CurrentUser } from '@/infra/auth/current-user-decorator';
import { UserPayload } from '@/infra/auth/jwt.strategy';
import { AppError } from '@/core/errors/app-error';

const createAccountBodySchema = z.object({
  name: z.string(),
  email: z.string().email(),
  password: z.string(),
  phone: z.string(),
  document: z.string(),
  companyId: z.string().optional().nullable(),
  isAdmin: z.boolean().optional(),
});

const bodyValidationPipe = new ZodValidationPipe(createAccountBodySchema);

type CreateAccountBodySchema = z.infer<typeof createAccountBodySchema>;

@Controller('/accounts')
@Public()
export class CreateAccountController {
  constructor(private registerUser: RegisterUserUseCase) {}

  @Post()
  @HttpCode(201)
  async handle(
    @Body(bodyValidationPipe) body: CreateAccountBodySchema,
    @CurrentUser() user: UserPayload | undefined,
  ) {
    console.log('Request not found', user);
    const { name, email, password, phone, document, companyId, isAdmin } = body;

    const result = await this.registerUser.execute({
      name,
      email,
      password,
      phone,
      document,
      createdBy: user?.sub,
      companyId,
      isAdmin,
    });

    if (result.isLeft()) {
      const error = result.value;

      if (error instanceof AppError) {
        throw error;
      }

      throw error;
    }
  }
}
