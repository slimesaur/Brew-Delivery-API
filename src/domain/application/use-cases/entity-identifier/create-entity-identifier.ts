import { Either, left, right } from '@/core/either';
import { UniqueEntityID } from '@/core/entities/unique-entity-id';
import { AlreadyExistsError } from '@/core/errors';
import { EntityIdentifiersRepository } from '@/domain/application/repositories';
import { EntityIdentifier } from '@/domain/enterprise/entities';
import { Injectable } from '@nestjs/common';

interface CreateEntityIdentifierUseCaseRequest {
  value: string;
  type: string;
  userId?: string | null;
  productTemplateId?: string | null;
  categoryId?: string | null;
  companyId?: string | null;
}

type CreateEntityIdentifierUseCaseResponse = Either<
  AlreadyExistsError,
  {
    entityIdentifier: EntityIdentifier;
  }
>;

@Injectable()
export class CreateEntityIdentifierUseCase {
  constructor(
    private entityIdentifiersRepository: EntityIdentifiersRepository,
  ) {}

  async execute({
    value,
    type,
    userId,
    productTemplateId,
    categoryId,
    companyId,
  }: CreateEntityIdentifierUseCaseRequest): Promise<CreateEntityIdentifierUseCaseResponse> {
    const existingIdentifier =
      await this.entityIdentifiersRepository.findByIdentifier({
        value,
        type,
        companyId: companyId ? new UniqueEntityID(companyId) : null,
      });

    if (existingIdentifier) {
      return left(
        new AlreadyExistsError('EntityIdentifier', `${type}:${value}`),
      );
    }

    const entityIdentifier = EntityIdentifier.create({
      value,
      type,
      userId: userId ? new UniqueEntityID(userId) : null,
      productTemplateId: productTemplateId
        ? new UniqueEntityID(productTemplateId)
        : null,
      categoryId: categoryId ? new UniqueEntityID(categoryId) : null,
      companyId: companyId ? new UniqueEntityID(companyId) : null,
    });

    await this.entityIdentifiersRepository.create(entityIdentifier);

    return right({
      entityIdentifier,
    });
  }
}
