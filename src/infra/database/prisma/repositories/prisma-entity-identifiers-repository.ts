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
import { Injectable } from '@nestjs/common';

import { PrismaEntityIdentifierMapper } from '../mappers';
import { PrismaService } from '../prisma.service';

@Injectable()
export class PrismaEntityIdentifiersRepository
  implements EntityIdentifiersRepository
{
  constructor(private prisma: PrismaService) {}

  async findByIdentifier({
    value,
    type,
    companyId,
  }: FindByIdentifierRequest): Promise<EntityIdentifier | null> {
    const entityIdentifier = await this.prisma.entityIdentifier.findFirst({
      where: {
        value,
        type,
        company_id: companyId?.toString() || null,
      },
    });

    if (!entityIdentifier) {
      return null;
    }

    return new PrismaEntityIdentifierMapper().toDomain(entityIdentifier);
  }

  async findByUserId({
    userId,
    companyId,
  }: FindByUserRequest): Promise<EntityIdentifier[]> {
    const identifiers = await this.prisma.entityIdentifier.findMany({
      where: {
        user_id: userId.toString(),
        company_id: companyId?.toString() || undefined,
      },
      orderBy: {
        created_at: 'desc',
      },
    });

    const mapper = new PrismaEntityIdentifierMapper();

    return identifiers.map((i) => mapper.toDomain(i));
  }

  async findByProductTemplateId({
    productTemplateId,
    companyId,
  }: FindByProductTemplateRequest): Promise<EntityIdentifier[]> {
    const identifiers = await this.prisma.entityIdentifier.findMany({
      where: {
        product_template_id: productTemplateId.toString(),
        company_id: companyId?.toString() || undefined,
      },
      orderBy: {
        created_at: 'desc',
      },
    });

    const mapper = new PrismaEntityIdentifierMapper();

    return identifiers.map((i) => mapper.toDomain(i));
  }

  async findByCategoryId({
    categoryId,
    companyId,
  }: FindByCategoryRequest): Promise<EntityIdentifier[]> {
    const identifiers = await this.prisma.entityIdentifier.findMany({
      where: {
        category_id: categoryId.toString(),
        company_id: companyId?.toString() || undefined,
      },
      orderBy: {
        created_at: 'desc',
      },
    });

    const mapper = new PrismaEntityIdentifierMapper();

    return identifiers.map((i) => mapper.toDomain(i));
  }

  async findByEntity({
    entityType,
    entityId,
    companyId,
  }: FindByEntityRequest): Promise<EntityIdentifier[]> {
    const whereClause: any = {
      company_id: companyId?.toString() || undefined,
    };

    switch (entityType) {
      case 'user':
        whereClause.user_id = entityId.toString();
        break;
      case 'product_template':
        whereClause.product_template_id = entityId.toString();
        break;
      case 'category':
        whereClause.category_id = entityId.toString();
        break;
    }

    const identifiers = await this.prisma.entityIdentifier.findMany({
      where: whereClause,
      orderBy: {
        created_at: 'desc',
      },
    });

    const mapper = new PrismaEntityIdentifierMapper();

    return identifiers.map((i) => mapper.toDomain(i));
  }

  async create(entityIdentifier: EntityIdentifier): Promise<void> {
    const data = new PrismaEntityIdentifierMapper().toPrisma(entityIdentifier);

    await this.prisma.entityIdentifier.create({
      data,
    });
  }

  async save(entityIdentifier: EntityIdentifier): Promise<void> {
    const data = new PrismaEntityIdentifierMapper().toPrisma(entityIdentifier);

    await this.prisma.entityIdentifier.update({
      where: {
        id: entityIdentifier.id.toString(),
      },
      data,
    });
  }

  async delete(entityIdentifier: EntityIdentifier): Promise<void> {
    await this.prisma.entityIdentifier.delete({
      where: {
        id: entityIdentifier.id.toString(),
      },
    });
  }

  async findById(id: UniqueEntityID): Promise<EntityIdentifier | null> {
    const entityIdentifier = await this.prisma.entityIdentifier.findUnique({
      where: {
        id: id.toString(),
      },
    });

    if (!entityIdentifier) {
      return null;
    }

    return new PrismaEntityIdentifierMapper().toDomain(entityIdentifier);
  }

  async deleteByUserAndType(
    userId: UniqueEntityID,
    type: string,
    companyId?: UniqueEntityID | null,
  ): Promise<void> {
    await this.prisma.entityIdentifier.deleteMany({
      where: {
        user_id: userId.toString(),
        type,
        company_id: companyId?.toString() || null,
      },
    });
  }

  async deleteByProductTemplateAndType(
    productTemplateId: UniqueEntityID,
    type: string,
    companyId?: UniqueEntityID | null,
  ): Promise<void> {
    await this.prisma.entityIdentifier.deleteMany({
      where: {
        product_template_id: productTemplateId.toString(),
        type,
        company_id: companyId?.toString() || null,
      },
    });
  }

  async deleteByCategoryAndType(
    categoryId: UniqueEntityID,
    type: string,
    companyId?: UniqueEntityID | null,
  ): Promise<void> {
    await this.prisma.entityIdentifier.deleteMany({
      where: {
        category_id: categoryId.toString(),
        type,
        company_id: companyId?.toString() || null,
      },
    });
  }
}
