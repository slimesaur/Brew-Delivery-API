import { Either, right } from '@/core/either';
import { UniqueEntityID } from '@/core/entities/unique-entity-id';
import {
  UserIdentifiersRepository,
  UsersRepository,
} from '@/domain/application/repositories';
import { User, UserIdentifier } from '@/domain/enterprise/entities';
import { Injectable } from '@nestjs/common';

interface FindUserByIdentifierUseCaseRequest {
  value: string;
  type: string;
  companyId?: string | null;
}

type FindUserByIdentifierUseCaseResponse = Either<
  null,
  {
    user: User | null;
    userIdentifier: UserIdentifier | null;
  }
>;

@Injectable()
export class FindUserByIdentifierUseCase {
  constructor(
    private userIdentifiersRepository: UserIdentifiersRepository,
    private usersRepository: UsersRepository,
  ) {}

  async execute({
    value,
    type,
    companyId,
  }: FindUserByIdentifierUseCaseRequest): Promise<FindUserByIdentifierUseCaseResponse> {
    const userIdentifier =
      await this.userIdentifiersRepository.findByIdentifier({
        value,
        type,
        companyId: companyId ? new UniqueEntityID(companyId) : null,
      });

    if (!userIdentifier) {
      return right({
        user: null,
        userIdentifier: null,
      });
    }

    const user = await this.usersRepository.findById(
      userIdentifier.userId.toString(),
    );

    return right({
      user,
      userIdentifier,
    });
  }
}
