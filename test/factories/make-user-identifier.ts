import { UniqueEntityID } from '@/core/entities/unique-entity-id';
import {
  UserIdentifier,
  UserIdentifierProps,
} from '@/domain/enterprise/entities';
import { faker } from '@faker-js/faker';

export function makeUserIdentifier(
  override: Partial<UserIdentifierProps> = {},
  id?: UniqueEntityID,
) {
  const userIdentifier = UserIdentifier.create(
    {
      value: faker.internet.email(),
      type: UserIdentifier.TYPES.EMAIL,
      userId: new UniqueEntityID(),
      companyId: null,
      ...override,
    },
    id,
  );

  return userIdentifier;
}
