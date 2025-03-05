import { Either, left, right } from '@/core/either';
import { WrongCredentialsError } from '@/core/errors';
import { User } from '@/domain/enterprise/entities';
import { Injectable } from '@nestjs/common';

import { Encrypter } from '../../cryptography/encrypter';
import { HashComparer } from '../../cryptography/hash-comparer';
import { UsersRepository } from '../../repositories/users-repository';

interface AuthenticateUserByPasswordUseCaseRequest {
  email: string;
  password: string;
}

type AuthenticateUserByPasswordUseCaseResponse = Either<
  WrongCredentialsError,
  {
    accessToken: string;
    refreshToken: string;
    user: User;
  }
>;

@Injectable()
export class AuthenticateUserByPasswordUseCase {
  constructor(
    private usersRepository: UsersRepository,
    private hashComparer: HashComparer,
    private encrypter: Encrypter,
  ) {}

  async execute({
    email,
    password,
  }: AuthenticateUserByPasswordUseCaseRequest): Promise<AuthenticateUserByPasswordUseCaseResponse> {
    const user = await this.usersRepository.findByEmail(email);

    if (!user) {
      return left(new WrongCredentialsError());
    }

    if (user.isInactive) {
      return left(new WrongCredentialsError());
    }

    const isPasswordValid = await this.hashComparer.compare(
      password,
      user.get('password'),
    );

    if (!isPasswordValid) {
      return left(new WrongCredentialsError());
    }

    const payload = {
      sub: user.id.toString(),
      roles: user.roles,
      company_id: user.get('companyId')?.toString(),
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
