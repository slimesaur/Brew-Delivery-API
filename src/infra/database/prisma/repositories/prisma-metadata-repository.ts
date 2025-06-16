import { MetadataRepository } from '@/domain/application/repositories/metadata-repository';
import { Metadata } from '@/domain/enterprise/entities/metadata';
import { Injectable } from '@nestjs/common';

import { PrismaMetadataMapper } from '../mappers';
import { PrismaService } from '../prisma.service';

@Injectable()
export class PrismaMetadataRepository implements MetadataRepository {
  constructor(private prisma: PrismaService) {}

  async create(metadata: Metadata): Promise<void> {
    const data = new PrismaMetadataMapper().toPrisma(metadata);

    await this.prisma.metadata.create({
      data,
    });
  }

  async findById(id: string): Promise<Metadata | null> {
    const metadata = await this.prisma.metadata.findUnique({
      where: {
        id,
      },
    });

    if (!metadata) {
      return null;
    }

    return metadata ? new PrismaMetadataMapper().toDomain(metadata) : null;
  }

  async find(
    code: string,
    provider: string,
    companyId?: string,
  ): Promise<Metadata[]> {
    const metadata = await this.prisma.metadata.findMany({
      where: {
        code,
        provider,
        company_id: companyId || null,
      },
    });

    if (!metadata) {
      return [];
    }

    const mapper = new PrismaMetadataMapper();

    return metadata.map((el) => mapper.toDomain(el));
  }

  async delete(id: string | string[]): Promise<void> {
    const parsed = Array.isArray(id) ? id : [id];
    await this.prisma.metadata.deleteMany({
      where: {
        id: {
          in: parsed,
        },
      },
    });
  }

  async save(metadata: Metadata): Promise<void> {
    const data = new PrismaMetadataMapper().toPrisma(metadata, true);

    await this.prisma.metadata.update({
      where: {
        id: metadata.id.toValue(),
      },
      data,
    });
  }
}
