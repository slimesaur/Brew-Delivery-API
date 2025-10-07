import { UniqueEntityID } from '@/core/entities/unique-entity-id';
import {
  EntityIdentifiersRepository,
  FindByIdentifierRequest,
  FindByUserRequest,
  FindByProductTemplateRequest,
  FindByCategoryRequest,
  FindByEntityRequest,
} from '@/domain/application/repositories';
import { EntityIdentifier } from '@/domain/enterprise/entities';

export class InMemoryEntityIdentifiersRepository
  implements EntityIdentifiersRepository
{
  public items: EntityIdentifier[] = [];

  async findByIdentifier({
    value,
    type,
    companyId,
  }: FindByIdentifierRequest): Promise<EntityIdentifier | null> {
    const identifier = this.items.find((item) => {
      const valueMatch = item.value === value;
      const typeMatch = item.type === type;
      const companyMatch =
        (companyId === null && item.companyId === null) ||
        (companyId === undefined && item.companyId === undefined) ||
        (companyId && item.companyId?.equals(companyId));

      return valueMatch && typeMatch && companyMatch;
    });

    return identifier || null;
  }

  async findByUserId({
    userId,
    companyId,
  }: FindByUserRequest): Promise<EntityIdentifier[]> {
    return this.items
      .filter((item) => {
        const userMatch = item.userId?.equals(userId);
        const companyMatch =
          companyId === undefined ||
          (companyId === null && item.companyId === null) ||
          (companyId && item.companyId?.equals(companyId));

        return userMatch && companyMatch;
      })
      .sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime());
  }

  async findByProductTemplateId({
    productTemplateId,
    companyId,
  }: FindByProductTemplateRequest): Promise<EntityIdentifier[]> {
    return this.items
      .filter((item) => {
        const productMatch = item.productTemplateId?.equals(productTemplateId);
        const companyMatch =
          companyId === undefined ||
          (companyId === null && item.companyId === null) ||
          (companyId && item.companyId?.equals(companyId));

        return productMatch && companyMatch;
      })
      .sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime());
  }

  async findByCategoryId({
    categoryId,
    companyId,
  }: FindByCategoryRequest): Promise<EntityIdentifier[]> {
    return this.items
      .filter((item) => {
        const categoryMatch = item.categoryId?.equals(categoryId);
        const companyMatch =
          companyId === undefined ||
          (companyId === null && item.companyId === null) ||
          (companyId && item.companyId?.equals(companyId));

        return categoryMatch && companyMatch;
      })
      .sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime());
  }

  async findByEntity({
    entityType,
    entityId,
    companyId,
  }: FindByEntityRequest): Promise<EntityIdentifier[]> {
    return this.items
      .filter((item) => {
        let entityMatch = false;

        switch (entityType) {
          case 'user':
            entityMatch = item.userId?.equals(entityId) ?? false;
            break;
          case 'product_template':
            entityMatch = item.productTemplateId?.equals(entityId) ?? false;
            break;
          case 'category':
            entityMatch = item.categoryId?.equals(entityId) ?? false;
            break;
        }

        const companyMatch =
          companyId === undefined ||
          (companyId === null && item.companyId === null) ||
          (companyId && item.companyId?.equals(companyId));

        return entityMatch && companyMatch;
      })
      .sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime());
  }

  async create(entityIdentifier: EntityIdentifier): Promise<void> {
    this.items.push(entityIdentifier);
  }

  async save(entityIdentifier: EntityIdentifier): Promise<void> {
    const index = this.items.findIndex((item) =>
      item.id.equals(entityIdentifier.id),
    );

    if (index !== -1) {
      this.items[index] = entityIdentifier;
    }
  }

  async delete(entityIdentifier: EntityIdentifier): Promise<void> {
    const index = this.items.findIndex((item) =>
      item.id.equals(entityIdentifier.id),
    );

    if (index !== -1) {
      this.items.splice(index, 1);
    }
  }

  async findById(id: UniqueEntityID): Promise<EntityIdentifier | null> {
    const identifier = this.items.find((item) => item.id.equals(id));

    return identifier || null;
  }

  async deleteByUserAndType(
    userId: UniqueEntityID,
    type: string,
    companyId?: UniqueEntityID | null,
  ): Promise<void> {
    this.items = this.items.filter((item) => {
      const userMatch = item.userId?.equals(userId);
      const typeMatch = item.type === type;
      const companyMatch =
        (companyId === null && item.companyId === null) ||
        (companyId === undefined && true) ||
        (companyId && item.companyId?.equals(companyId));

      return !(userMatch && typeMatch && companyMatch);
    });
  }

  async deleteByProductTemplateAndType(
    productTemplateId: UniqueEntityID,
    type: string,
    companyId?: UniqueEntityID | null,
  ): Promise<void> {
    this.items = this.items.filter((item) => {
      const productMatch = item.productTemplateId?.equals(productTemplateId);
      const typeMatch = item.type === type;
      const companyMatch =
        (companyId === null && item.companyId === null) ||
        (companyId === undefined && true) ||
        (companyId && item.companyId?.equals(companyId));

      return !(productMatch && typeMatch && companyMatch);
    });
  }

  async deleteByCategoryAndType(
    categoryId: UniqueEntityID,
    type: string,
    companyId?: UniqueEntityID | null,
  ): Promise<void> {
    this.items = this.items.filter((item) => {
      const categoryMatch = item.categoryId?.equals(categoryId);
      const typeMatch = item.type === type;
      const companyMatch =
        (companyId === null && item.companyId === null) ||
        (companyId === undefined && true) ||
        (companyId && item.companyId?.equals(companyId));

      return !(categoryMatch && typeMatch && companyMatch);
    });
  }
}
