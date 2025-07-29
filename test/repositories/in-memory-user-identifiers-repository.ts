import { UniqueEntityID } from '@/core/entities/unique-entity-id';
import {
  UserIdentifiersRepository,
  FindUserByIdentifierRequest,
  FindIdentifiersByUserRequest,
} from '@/domain/application/repositories';
import { UserIdentifier } from '@/domain/enterprise/entities';

export class InMemoryUserIdentifiersRepository
  implements UserIdentifiersRepository
{
  public items: UserIdentifier[] = [];

  async findByIdentifier({
    value,
    type,
    companyId,
  }: FindUserByIdentifierRequest): Promise<UserIdentifier | null> {
    const identifier = this.items.find((item) => {
      const matchesValue = item.value === value;
      const matchesType = item.type === type;
      const matchesCompany = companyId
        ? (item.companyId?.equals(companyId) ?? false)
        : item.companyId === null || item.companyId === undefined;

      return matchesValue && matchesType && matchesCompany;
    });

    return identifier || null;
  }

  async findByUserId({
    userId,
    companyId,
  }: FindIdentifiersByUserRequest): Promise<UserIdentifier[]> {
    return this.items.filter((item) => {
      const matchesUser = item.userId.equals(userId);
      const matchesCompany = companyId
        ? (item.companyId?.equals(companyId) ?? false)
        : true; // Return all if no company filter

      return matchesUser && matchesCompany;
    });
  }

  async create(userIdentifier: UserIdentifier): Promise<void> {
    this.items.push(userIdentifier);
  }

  async save(userIdentifier: UserIdentifier): Promise<void> {
    const itemIndex = this.items.findIndex((item) =>
      item.id.equals(userIdentifier.id),
    );

    if (itemIndex >= 0) {
      this.items[itemIndex] = userIdentifier;
    }
  }

  async delete(userIdentifier: UserIdentifier): Promise<void> {
    const itemIndex = this.items.findIndex((item) =>
      item.id.equals(userIdentifier.id),
    );

    if (itemIndex >= 0) {
      this.items.splice(itemIndex, 1);
    }
  }

  async findById(id: UniqueEntityID): Promise<UserIdentifier | null> {
    const identifier = this.items.find((item) => item.id.equals(id));

    return identifier || null;
  }

  async deleteByUserAndType(
    userId: UniqueEntityID,
    type: string,
    companyId?: UniqueEntityID | null,
  ): Promise<void> {
    this.items = this.items.filter((item) => {
      const matchesUser = item.userId.equals(userId);
      const matchesType = item.type === type;
      const matchesCompany = companyId
        ? (item.companyId?.equals(companyId) ?? false)
        : item.companyId === null || item.companyId === undefined;

      // Keep items that DON'T match all criteria
      return !(matchesUser && matchesType && matchesCompany);
    });
  }
}
