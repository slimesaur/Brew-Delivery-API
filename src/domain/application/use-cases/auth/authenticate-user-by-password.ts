import { Injectable } from '@nestjs/common';

import { Either, left, right } from '@/core/either';
import { WrongCredentialsError } from '@/core/errors';

import { UsersRepository } from '../../repositories/users-repository';
import { HashComparer } from '../../cryptography/hash-comparer';
import { Encrypter } from '../../cryptography/encrypter';

interface AuthenticateUserByPasswordUseCaseRequest {
  email: string;
  password: string;
}

type AuthenticateUserByPasswordUseCaseResponse = Either<
  WrongCredentialsError,
  {
    accessToken: string;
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

    const isPasswordValid = await this.hashComparer.compare(
      password,
      user.get('password'),
    );

    if (!isPasswordValid) {
      return left(new WrongCredentialsError());
    }

    const accessToken = await this.encrypter.encrypt({
      sub: user.id.toString(),
      roles: user.roles,
    });

    return right({
      accessToken,
    });
  }
}
