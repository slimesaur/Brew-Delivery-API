import { PaginatedResult } from '@/core/repositories/paginated-result';
import { PaginationParams } from '@/core/repositories/pagination-params';
import {
  BansRepository,
  PaginationBanParams,
} from '@/domain/application/repositories/bans-repository';
import { Ban } from '@/domain/enterprise/entities/ban';
import { Injectable } from '@nestjs/common';

import { PrismaBanMapper } from '../mappers';
import { PrismaService } from '../prisma.service';

@Injectable()
export class PrismaBansRepository implements BansRepository {
  constructor(private prisma: PrismaService) {}

  async findById(id: string): Promise<Ban | null> {
    const ban = await this.prisma.ban.findUnique({
      where: {
        id,
      },
    });

    if (!ban) {
      return null;
    }

    return new PrismaBanMapper().toDomain(ban);
  }

  async findByValue(value: string): Promise<Ban | null> {
    const ban = await this.prisma.ban.findFirst({
      where: {
        value,
      },
    });

    if (!ban) {
      return null;
    }

    return new PrismaBanMapper().toDomain(ban);
  }

  async findMany(params: PaginationBanParams) {
    const { limit, page } = new PaginationParams(params);

    const bans = await this.prisma.ban.findMany({
      take: limit,
      skip: (page - 1) * limit,
    });

    const total = await this.prisma.ban.count();

    const mapper = new PrismaBanMapper();

    return new PaginatedResult({
      total,
      data: bans.map((el) => mapper.toDomain(el)),
      limit: limit,
      page: page,
    });
  }

  async save(ban: Ban): Promise<void> {
    const data = new PrismaBanMapper().toPrisma(ban, true);

    await this.prisma.ban.update({
      where: {
        id: ban.id.toString(),
      },
      data,
    });
  }

  async delete(ban: Ban): Promise<void> {
    await this.prisma.ban.delete({
      where: {
        id: ban.id.toString(),
      },
    });
  }

  async create(ban: Ban): Promise<void> {
    const data = new PrismaBanMapper().toPrisma(ban);

    await this.prisma.ban.create({
      data,
    });
  }

  async isBanned(...params: string[]): Promise<boolean> {
    const count = await this.prisma.ban.count({
      where: {
        value: {
          in: params,
        },
      },
    });

    return count > 0;
  }

  async updateUserReferences(
    oldUserId: string,
    newUserId: string,
  ): Promise<void> {
    await this.prisma.ban.updateMany({
      where: { created_by: oldUserId },
      data: { created_by: newUserId },
    });
  }
}
