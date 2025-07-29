import { Either, left, right } from '@/core/either';
import { UniqueEntityID } from '@/core/entities/unique-entity-id';
import { AlreadyExistsError } from '@/core/errors';
import { UserIdentifiersRepository } from '@/domain/application/repositories';
import { UserIdentifier } from '@/domain/enterprise/entities';
import { Injectable } from '@nestjs/common';

interface CreateUserIdentifierUseCaseRequest {
  value: string;
  type: string;
  userId: string;
  companyId?: string | null;
}

type CreateUserIdentifierUseCaseResponse = Either<
  AlreadyExistsError,
  {
    userIdentifier: UserIdentifier;
  }
>;

@Injectable()
export class CreateUserIdentifierUseCase {
  constructor(private userIdentifiersRepository: UserIdentifiersRepository) {}

  async execute({
    value,
    type,
    userId,
    companyId,
  }: CreateUserIdentifierUseCaseRequest): Promise<CreateUserIdentifierUseCaseResponse> {
    const existingIdentifier =
      await this.userIdentifiersRepository.findByIdentifier({
        value,
        type,
        companyId: companyId ? new UniqueEntityID(companyId) : null,
      });

    if (existingIdentifier) {
      return left(new AlreadyExistsError('UserIdentifier', `${type}:${value}`));
    }

    const userIdentifier = UserIdentifier.create({
      value,
      type,
      userId: new UniqueEntityID(userId),
      companyId: companyId ? new UniqueEntityID(companyId) : null,
    });

    await this.userIdentifiersRepository.create(userIdentifier);

    return right({
      userIdentifier,
    });
  }
}
