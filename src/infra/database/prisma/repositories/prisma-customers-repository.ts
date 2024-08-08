import { Injectable } from "@nestjs/common";
import { PrismaService } from "../prisma.service";
import { CustomersRepository } from "@/domain/ecommerce/application/repositories/customers-repository";
import { Customer } from "@/domain/ecommerce/enterprise/entities/customer";
import { PrismaCustomerMapper } from "../mappers/prisma-customer-mapper";

@Injectable()
export class PrismaCustomersRepository implements CustomersRepository {
  constructor(private prisma: PrismaService) {}

  async findByEmail(email: string): Promise<Customer | null> {
    const customer = await this.prisma.customer.findUnique({
      where: {
        email,
      },
    });

    if (!customer) {
      return null;
    }

    return PrismaCustomerMapper.toDomain(customer);
  }

  async create(customer: Customer): Promise<void> {
    const data = PrismaCustomerMapper.toPrisma(customer);

    await this.prisma.customer.create({
      data,
    });
  }
}
