import { PaginatedResult } from '@/core/repositories/paginated-result';
import { PaginationParams } from '@/core/repositories/pagination-params';
import {
  BannersRepository,
  PaginationBannerParams,
} from '@/domain/application/repositories/banners-repository';
import { Banner } from '@/domain/enterprise/entities/banner';
import { Injectable } from '@nestjs/common';

import { PrismaBannerMapper } from '../mappers';
import { PrismaService } from '../prisma.service';

@Injectable()
export class PrismaBannersRepository implements BannersRepository {
  constructor(private prisma: PrismaService) {}

  async findById(id: string): Promise<Banner | null> {
    const banner = await this.prisma.banner.findUnique({
      where: {
        id,
      },
      include: {
        attachment: true,
      },
    });

    if (!banner) {
      return null;
    }

    return PrismaBannerMapper.toDomain(banner);
  }

  async findMany(params: PaginationBannerParams) {
    const { limit, page } = new PaginationParams(params);

    const banners = await this.prisma.banner.findMany({
      include: {
        attachment: true,
      },
    });

    const total = await this.prisma.banner.count();

    return new PaginatedResult({
      total,
      data: banners.map(PrismaBannerMapper.toDomain),
      limit: limit,
      page: page,
    });
  }

  async save(banner: Banner): Promise<void> {
    const data = PrismaBannerMapper.toPrisma(banner);

    await this.prisma.banner.update({
      where: {
        id: banner.id.toString(),
      },
      data,
    });
  }

  async delete(banner: Banner): Promise<void> {
    await this.prisma.banner.delete({
      where: {
        id: banner.id.toString(),
      },
    });
  }

  async create(banner: Banner): Promise<void> {
    const data = PrismaBannerMapper.toPrisma(banner);

    await this.prisma.banner.create({
      data,
    });
  }
}
