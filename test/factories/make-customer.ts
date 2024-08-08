import { faker } from "@faker-js/faker";

import { UniqueEntityID } from "@/core/entities/unique-entity-id";
import {
  Customer,
  CustomerProps,
} from "@/domain/ecommerce/enterprise/entities/customer";
import { Injectable } from "@nestjs/common";
import { PrismaService } from "@/infra/database/prisma/prisma.service";
import { PrismaCustomerMapper } from "@/infra/database/prisma/mappers/prisma-customer-mapper";

export function makeCustomer(
  override: Partial<CustomerProps> = {},
  id?: UniqueEntityID
) {
  const customer = Customer.create(
    {
      name: faker.person.fullName(),
      phone: faker.phone.number(),
      email: faker.internet.email(),
      password: faker.internet.password(),
      ...override,
    },
    id
  );

  return customer;
}

@Injectable()
export class CustomerFactory {
  constructor(private prisma: PrismaService) {}

  async makePrismaCustomer(
    data: Partial<CustomerProps> = {}
  ): Promise<Customer> {
    const customer = makeCustomer(data);

    await this.prisma.customer.create({
      data: PrismaCustomerMapper.toPrisma(customer),
    });

    return customer;
  }
}
