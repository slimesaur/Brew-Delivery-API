import { PaginatedResult } from '@/core/repositories/paginated-result';
import {
  FreightsRepository,
  PaginationFreightParams,
} from '@/domain/application/repositories/freights-repository';
import { Freight } from '@/domain/enterprise/entities/freight';
import { Injectable } from '@nestjs/common';

import { PrismaFreightMapper } from '../mappers';
import { PrismaService } from '../prisma.service';

@Injectable()
export class PrismaFreightsRepository implements FreightsRepository {
  constructor(private prisma: PrismaService) {}

  async findById(id: string): Promise<Freight | null> {
    const freight = await this.prisma.freight.findUnique({
      where: {
        id,
      },
    });

    if (!freight) {
      return null;
    }

    return PrismaFreightMapper.toDomain(freight);
  }

  async findByCompanyId(companyId?: string): Promise<Freight | null> {
    const freight = await this.prisma.freight.findFirst({
      where: {
        company_id: companyId || null,
      },
    });

    if (!freight) {
      return null;
    }

    return PrismaFreightMapper.toDomain(freight);
  }

  async findMany({ limit, page }: PaginationFreightParams) {
    const freights = await this.prisma.freight.findMany();

    const total = await this.prisma.freight.count();

    return new PaginatedResult({
      total,
      data: freights.map(PrismaFreightMapper.toDomain),
      limit: limit,
      page: page,
    });
  }

  async save(freight: Freight): Promise<void> {
    const data = PrismaFreightMapper.toPrisma(freight);

    await this.prisma.freight.update({
      where: {
        id: freight.id.toString(),
      },
      data,
    });
  }

  async delete(freight: Freight): Promise<void> {
    await this.prisma.freight.delete({
      where: {
        id: freight.id.toString(),
      },
    });
  }

  async create(freight: Freight): Promise<void> {
    const data = PrismaFreightMapper.toPrisma(freight);

    await this.prisma.freight.create({
      data,
    });
  }
}
