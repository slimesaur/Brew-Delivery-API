import { UniqueEntityID } from '@/core/entities/unique-entity-id';
import { UserIdentifier } from '@/domain/enterprise/entities';

export interface FindUserByIdentifierRequest {
  value: string;
  type: string;
  companyId?: UniqueEntityID | null;
}

export interface FindIdentifiersByUserRequest {
  userId: UniqueEntityID;
  companyId?: UniqueEntityID | null;
}

export abstract class UserIdentifiersRepository {
  abstract findByIdentifier(
    params: FindUserByIdentifierRequest,
  ): Promise<UserIdentifier | null>;

  abstract findByUserId(
    params: FindIdentifiersByUserRequest,
  ): Promise<UserIdentifier[]>;

  abstract create(userIdentifier: UserIdentifier): Promise<void>;

  abstract save(userIdentifier: UserIdentifier): Promise<void>;

  abstract delete(userIdentifier: UserIdentifier): Promise<void>;

  abstract findById(id: UniqueEntityID): Promise<UserIdentifier | null>;

  abstract deleteByUserAndType(
    userId: UniqueEntityID,
    type: string,
    companyId?: UniqueEntityID | null,
  ): Promise<void>;
}
