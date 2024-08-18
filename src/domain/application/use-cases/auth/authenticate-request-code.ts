import { Injectable } from '@nestjs/common';

import { Either, left, right } from '@/core/either';
import { NotPossibleSendCodeError, WrongCredentialsError } from '@/core/errors';

import { UsersRepository } from '../../repositories/users-repository';
import { Authenticator } from '../../auth';

interface AuthenticateRequestCodeUseCaseRequest {
  email: string;
  mode: 'sms' | 'email';
}

type AuthenticateRequestCodeUseCaseResponse = Either<
  WrongCredentialsError | NotPossibleSendCodeError,
  null
>;

@Injectable()
export class AuthenticateRequestCodeUseCase {
  constructor(
    private usersRepository: UsersRepository,
    private authenticator: Authenticator,
  ) {}

  async execute({
    email,
    mode,
  }: AuthenticateRequestCodeUseCaseRequest): Promise<AuthenticateRequestCodeUseCaseResponse> {
    const user = await this.usersRepository.findByEmail(email);

    if (!user) {
      return left(new WrongCredentialsError());
    }

    if (user.isInactive) {
      return left(new WrongCredentialsError());
    }

    const codeSent = await this.authenticator.createCode(user, mode);

    if (!codeSent) {
      return left(new NotPossibleSendCodeError(mode));
    }

    return right(null);
  }
}
