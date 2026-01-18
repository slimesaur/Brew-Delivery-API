import {
  AddressesRepository,
  AddressFilters,
} from '@/domain/application/repositories';
import { Address } from '@/domain/enterprise/entities';
import { Injectable } from '@nestjs/common';
import { Prisma } from '@prisma/client';

import { PrismaAddressMapper } from '../mappers';
import { PrismaService } from '../prisma.service';

@Injectable()
export class PrismaAddressesRepository implements AddressesRepository {
  constructor(private prisma: PrismaService) {}

  async findById(id: string): Promise<Address | null> {
    const address = await this.prisma.address.findUnique({
      where: { id },
    });

    if (!address) {
      return null;
    }

    return new PrismaAddressMapper().toDomain(address);
  }

  async findByIdAndUserId(id: string, userId: string): Promise<Address | null> {
    const address = await this.prisma.address.findFirst({
      where: {
        id,
        user_id: userId,
      },
    });

    if (!address) {
      return null;
    }

    return new PrismaAddressMapper().toDomain(address);
  }

  async findManyByUserId(
    userId: string,
    filters?: AddressFilters,
  ): Promise<Address[]> {
    const where: Prisma.AddressWhereInput = {
      user_id: userId,
    };

    if (filters?.name) {
      where.name = { contains: filters.name, mode: 'insensitive' };
    }

    if (filters?.city) {
      where.city = { contains: filters.city, mode: 'insensitive' };
    }

    if (filters?.state) {
      where.state = { contains: filters.state, mode: 'insensitive' };
    }

    if (filters?.neighborhood) {
      where.neighborhood = {
        contains: filters.neighborhood,
        mode: 'insensitive',
      };
    }

    const addresses = await this.prisma.address.findMany({
      where,
      orderBy: { created_at: 'desc' },
    });

    const mapper = new PrismaAddressMapper();
    return addresses.map((address) => mapper.toDomain(address));
  }

  async create(address: Address): Promise<void> {
    const data = new PrismaAddressMapper().toPrisma(address);

    await this.prisma.address.create({ data });
  }

  async save(address: Address): Promise<void> {
    const data = new PrismaAddressMapper().toPrisma(address, true);

    await this.prisma.address.update({
      where: { id: address.id.toString() },
      data,
    });
  }

  async delete(address: Address): Promise<void> {
    await this.prisma.address.delete({
      where: { id: address.id.toString() },
    });
  }
}
