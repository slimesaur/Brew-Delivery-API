import { UniqueEntityID } from '@/core/entities/unique-entity-id';
import { EntityIdentifier } from '@/domain/enterprise/entities';

export interface FindByIdentifierRequest {
  value: string;
  type: string;
  companyId?: UniqueEntityID | null;
}

export interface FindByUserRequest {
  userId: UniqueEntityID;
  companyId?: UniqueEntityID | null;
}

export interface FindByProductTemplateRequest {
  productTemplateId: UniqueEntityID;
  companyId?: UniqueEntityID | null;
}

export interface FindByCategoryRequest {
  categoryId: UniqueEntityID;
  companyId?: UniqueEntityID | null;
}

export interface FindByEntityRequest {
  entityType: 'user' | 'product_template' | 'category';
  entityId: UniqueEntityID;
  companyId?: UniqueEntityID | null;
}

export abstract class EntityIdentifiersRepository {
  abstract findByIdentifier(
    params: FindByIdentifierRequest,
  ): Promise<EntityIdentifier | null>;

  abstract findByUserId(params: FindByUserRequest): Promise<EntityIdentifier[]>;

  abstract findByProductTemplateId(
    params: FindByProductTemplateRequest,
  ): Promise<EntityIdentifier[]>;

  abstract findByCategoryId(
    params: FindByCategoryRequest,
  ): Promise<EntityIdentifier[]>;

  abstract findByEntity(
    params: FindByEntityRequest,
  ): Promise<EntityIdentifier[]>;

  abstract create(entityIdentifier: EntityIdentifier): Promise<void>;

  abstract save(entityIdentifier: EntityIdentifier): Promise<void>;

  abstract delete(entityIdentifier: EntityIdentifier): Promise<void>;

  abstract findById(id: UniqueEntityID): Promise<EntityIdentifier | null>;

  abstract deleteByUserAndType(
    userId: UniqueEntityID,
    type: string,
    companyId?: UniqueEntityID | null,
  ): Promise<void>;

  abstract deleteByProductTemplateAndType(
    productTemplateId: UniqueEntityID,
    type: string,
    companyId?: UniqueEntityID | null,
  ): Promise<void>;

  abstract deleteByCategoryAndType(
    categoryId: UniqueEntityID,
    type: string,
    companyId?: UniqueEntityID | null,
  ): Promise<void>;
}
