import { Either, left, right } from '@/core/either';
import { ResourceNotFoundError } from '@/core/errors';
import { User } from '@/domain/enterprise/entities';
import { Injectable } from '@nestjs/common';

import { UsersRepository } from '../../repositories';

interface ToggleUserUseCaseRequest {
  userId: string;
}

type ToggleUserUseCaseResponse = Either<
  ResourceNotFoundError,
  {
    user: User;
  }
>;

@Injectable()
export class ToggleUserUseCase {
  constructor(private usersRepository: UsersRepository) {}

  async execute({
    userId,
  }: ToggleUserUseCaseRequest): Promise<ToggleUserUseCaseResponse> {
    const user = await this.usersRepository.findById(userId);

    if (!user) {
      return left(new ResourceNotFoundError('id', userId));
    }

    user.toggle();

    await this.usersRepository.save(user);

    return right({
      user,
    });
  }
}
