import { UniqueEntityID } from '@/core/entities/unique-entity-id';
import {
  UserIdentifiersRepository,
  FindUserByIdentifierRequest,
  FindIdentifiersByUserRequest,
} from '@/domain/application/repositories';
import { UserIdentifier } from '@/domain/enterprise/entities';
import { Injectable } from '@nestjs/common';

import { PrismaUserIdentifierMapper } from '../mappers';
import { PrismaService } from '../prisma.service';

@Injectable()
export class PrismaUserIdentifiersRepository
  implements UserIdentifiersRepository
{
  constructor(private prisma: PrismaService) {}

  async findByIdentifier({
    value,
    type,
    companyId,
  }: FindUserByIdentifierRequest): Promise<UserIdentifier | null> {
    const userIdentifier = await this.prisma.userIdentifier.findFirst({
      where: {
        value,
        type,
        company_id: companyId?.toString() || null,
      },
    });

    if (!userIdentifier) {
      return null;
    }

    return new PrismaUserIdentifierMapper().toDomain(userIdentifier);
  }

  async findByUserId({
    userId,
    companyId,
  }: FindIdentifiersByUserRequest): Promise<UserIdentifier[]> {
    const identifiers = await this.prisma.userIdentifier.findMany({
      where: {
        user_id: userId.toString(),
        company_id: companyId?.toString() || undefined,
      },
      orderBy: {
        created_at: 'desc',
      },
    });

    const mapper = new PrismaUserIdentifierMapper();

    return identifiers.map((i) => mapper.toDomain(i));
  }

  async create(userIdentifier: UserIdentifier): Promise<void> {
    const data = new PrismaUserIdentifierMapper().toPrisma(userIdentifier);

    await this.prisma.userIdentifier.create({
      data,
    });
  }

  async save(userIdentifier: UserIdentifier): Promise<void> {
    const data = new PrismaUserIdentifierMapper().toPrisma(userIdentifier);

    await this.prisma.userIdentifier.update({
      where: {
        id: userIdentifier.id.toString(),
      },
      data,
    });
  }

  async delete(userIdentifier: UserIdentifier): Promise<void> {
    await this.prisma.userIdentifier.delete({
      where: {
        id: userIdentifier.id.toString(),
      },
    });
  }

  async findById(id: UniqueEntityID): Promise<UserIdentifier | null> {
    const userIdentifier = await this.prisma.userIdentifier.findUnique({
      where: {
        id: id.toString(),
      },
    });

    if (!userIdentifier) {
      return null;
    }

    return new PrismaUserIdentifierMapper().toDomain(userIdentifier);
  }

  async deleteByUserAndType(
    userId: UniqueEntityID,
    type: string,
    companyId?: UniqueEntityID | null,
  ): Promise<void> {
    await this.prisma.userIdentifier.deleteMany({
      where: {
        user_id: userId.toString(),
        type,
        company_id: companyId?.toString() || null,
      },
    });
  }
}
