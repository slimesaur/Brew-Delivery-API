import { Either, left, right } from '@/core/either';
import {
  InvalidTokenError,
  TokenExpiredError,
  WrongCredentialsError,
} from '@/core/errors';
import { User } from '@/domain/enterprise/entities';
import { Injectable } from '@nestjs/common';

import { Encrypter } from '../../cryptography/encrypter';
import { UsersRepository } from '../../repositories/users-repository';

interface AuthenticateByCodeCodeUseCaseRequest {
  accessToken: string;
  refreshToken: string;
}

type Playload = {
  sub: string;
  roles: string[];
  company_id?: string;
};

type AuthenticateByCodeCodeUseCaseResponse = Either<
  WrongCredentialsError | InvalidTokenError | TokenExpiredError,
  {
    accessToken: string;
    refreshToken: string;
    user: User;
  }
>;

@Injectable()
export class AuthenticateRefreshTokenUseCase {
  constructor(
    private usersRepository: UsersRepository,
    private encrypter: Encrypter,
  ) {}

  async execute({
    accessToken,
    refreshToken,
  }: AuthenticateByCodeCodeUseCaseRequest): Promise<AuthenticateByCodeCodeUseCaseResponse> {
    const accessTokenPayload = await this.encrypter.decrypt<Playload>(
      accessToken,
      'access',
      true,
    );

    const refreshTokenPayload = await this.encrypter.decrypt<Playload>(
      refreshToken,
      'refresh',
    );

    if (accessTokenPayload.isLeft()) {
      return left(accessTokenPayload.value);
    }

    if (refreshTokenPayload.isLeft()) {
      return left(refreshTokenPayload.value);
    }

    if (accessTokenPayload.value.sub !== refreshTokenPayload.value.sub) {
      return left(new WrongCredentialsError());
    }

    const user = await this.usersRepository.findById(
      accessTokenPayload.value.sub,
    );

    if (!user) {
      return left(new WrongCredentialsError());
    }

    if (user.isInactive) {
      return left(new WrongCredentialsError());
    }

    const payload = {
      sub: user.id.toString(),
      roles: user.roles,
      company_id: user.get('companyId')?.toString(),
    };

    const updatedAccessToken = await this.encrypter.encrypt(payload, 'access');
    const updatedRefreshToken = await this.encrypter.encrypt(
      payload,
      'refresh',
    );

    await this.encrypter.invalidate(refreshToken);
    await this.encrypter.invalidate(accessToken);

    return right({
      accessToken: updatedAccessToken,
      refreshToken: updatedRefreshToken,
      user,
    });
  }
}
