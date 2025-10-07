import { UniqueEntityID } from '@/core/entities/unique-entity-id';
import {
  EntityIdentifier,
  EntityIdentifierProps,
} from '@/domain/enterprise/entities';
import { faker } from '@faker-js/faker';

export function makeEntityIdentifier(
  override: Partial<EntityIdentifierProps> = {},
  id?: UniqueEntityID,
) {
  const entityIdentifier = EntityIdentifier.create(
    {
      value: faker.internet.email(),
      type: EntityIdentifier.TYPES.EMAIL,
      userId: new UniqueEntityID(),
      productTemplateId: null,
      categoryId: null,
      companyId: null,
      ...override,
    },
    id,
  );

  return entityIdentifier;
}
