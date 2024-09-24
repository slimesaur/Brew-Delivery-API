import { Injectable } from '@nestjs/common';

import { Either, left, right } from '@/core/either';
import { WrongCredentialsError } from '@/core/errors';

import { User } from '@/domain/enterprise/entities';

import { UsersRepository } from '../../repositories/users-repository';
import { Authenticator } from '../../auth';
import { Encrypter } from '../../cryptography/encrypter';

interface AuthenticateByCodeCodeUseCaseRequest {
  email: string;
  code: string;
}

type AuthenticateByCodeCodeUseCaseResponse = Either<
  WrongCredentialsError,
  {
    accessToken: string;
    refreshToken: string;
    user: User;
  }
>;

@Injectable()
export class AuthenticateByCodeCodeUseCase {
  constructor(
    private usersRepository: UsersRepository,
    private authenticator: Authenticator,
    private encrypter: Encrypter,
  ) {}

  async execute({
    email,
    code,
  }: AuthenticateByCodeCodeUseCaseRequest): Promise<AuthenticateByCodeCodeUseCaseResponse> {
    const user = await this.usersRepository.findByEmail(email);

    if (!user) {
      return left(new WrongCredentialsError());
    }

    if (user.isInactive) {
      return left(new WrongCredentialsError());
    }

    const codeSent = await this.authenticator.validateCode(user, code);

    if (!codeSent) {
      return left(new WrongCredentialsError());
    }

    const payload = {
      sub: user.id.toString(),
      roles: user.roles,
      company_id: user.get('companyId')?.toString,
    };

    const accessToken = await this.encrypter.encrypt(payload, 'access');
    const refreshToken = await this.encrypter.encrypt(payload, 'refresh');

    return right({
      accessToken,
      refreshToken,
      user,
    });
  }
}
