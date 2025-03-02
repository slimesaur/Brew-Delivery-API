import { PaginatedResult } from '@/core/repositories/paginated-result';
import { PaginationParams } from '@/core/repositories/pagination-params';
import {
  ProductProductsRepository,
  PaginationProductProductParams,
} from '@/domain/application/repositories/product-products-repository';
import { ProductProduct } from '@/domain/enterprise/entities/product-product';
import { Injectable } from '@nestjs/common';

import { PrismaProductProductMapper } from '../mappers';
import { PrismaService } from '../prisma.service';

@Injectable()
export class PrismaProductProductsRepository
  implements ProductProductsRepository
{
  constructor(private prisma: PrismaService) {}

  async findById(id: string): Promise<ProductProduct | null> {
    const productProduct = await this.prisma.productProduct.findUnique({
      where: {
        id,
      },
    });

    if (!productProduct) {
      return null;
    }

    return PrismaProductProductMapper.toDomain(productProduct);
  }

  async findMany(params: PaginationProductProductParams) {
    const { limit, page } = new PaginationParams(params);

    const productProducts = await this.prisma.productProduct.findMany();

    const total = await this.prisma.productProduct.count();

    return new PaginatedResult({
      total,
      data: productProducts.map(PrismaProductProductMapper.toDomain),
      limit: limit,
      page: page,
    });
  }

  async save(productProduct: ProductProduct): Promise<void> {
    const data = PrismaProductProductMapper.toPrisma(productProduct);

    await this.prisma.productProduct.update({
      where: {
        id: productProduct.id.toString(),
      },
      data,
    });
  }

  async delete(productProduct: ProductProduct): Promise<void> {
    await this.prisma.productProduct.delete({
      where: {
        id: productProduct.id.toString(),
      },
    });
  }

  async create(productProduct: ProductProduct): Promise<void> {
    const data = PrismaProductProductMapper.toPrisma(productProduct);

    await this.prisma.productProduct.create({
      data,
    });
  }
}
