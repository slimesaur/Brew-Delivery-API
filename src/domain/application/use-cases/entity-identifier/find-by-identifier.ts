import { Either, right } from '@/core/either';
import { UniqueEntityID } from '@/core/entities/unique-entity-id';
import {
  EntityIdentifiersRepository,
  UsersRepository,
  ProductTemplatesRepository,
  CategoriesRepository,
} from '@/domain/application/repositories';
import {
  User,
  EntityIdentifier,
  ProductTemplate,
  Category,
} from '@/domain/enterprise/entities';
import { Injectable } from '@nestjs/common';

interface FindByIdentifierUseCaseRequest {
  value: string;
  type: string;
  companyId?: string | null;
}

type FindByIdentifierUseCaseResponse = Either<
  null,
  {
    user: User | null;
    productTemplate: ProductTemplate | null;
    category: Category | null;
    entityIdentifier: EntityIdentifier | null;
  }
>;

@Injectable()
export class FindByIdentifierUseCase {
  constructor(
    private entityIdentifiersRepository: EntityIdentifiersRepository,
    private usersRepository: UsersRepository,
    private productTemplatesRepository: ProductTemplatesRepository,
    private categoriesRepository: CategoriesRepository,
  ) {}

  async execute({
    value,
    type,
    companyId,
  }: FindByIdentifierUseCaseRequest): Promise<FindByIdentifierUseCaseResponse> {
    const entityIdentifier =
      await this.entityIdentifiersRepository.findByIdentifier({
        value,
        type,
        companyId: companyId ? new UniqueEntityID(companyId) : null,
      });

    if (!entityIdentifier) {
      return right({
        user: null,
        productTemplate: null,
        category: null,
        entityIdentifier: null,
      });
    }

    let user: User | null = null;
    let productTemplate: ProductTemplate | null = null;
    let category: Category | null = null;

    if (entityIdentifier.isForUser() && entityIdentifier.userId) {
      user = await this.usersRepository.findById(
        entityIdentifier.userId.toString(),
      );
    } else if (
      entityIdentifier.isForProduct() &&
      entityIdentifier.productTemplateId
    ) {
      productTemplate = await this.productTemplatesRepository.findById(
        entityIdentifier.productTemplateId.toString(),
      );
    } else if (
      entityIdentifier.isForCategory() &&
      entityIdentifier.categoryId
    ) {
      category = await this.categoriesRepository.findById(
        entityIdentifier.categoryId.toString(),
      );
    }

    return right({
      user,
      productTemplate,
      category,
      entityIdentifier,
    });
  }
}
