import { faker } from '@faker-js/faker';
import { cnpj } from 'cpf-cnpj-validator';

import { UniqueEntityID } from '@/core/entities/unique-entity-id';
import { Company, CompanyProps } from '@/domain/enterprise/entities/company';
import { Injectable } from '@nestjs/common';
import { PrismaService } from '@/infra/database/prisma/prisma.service';
import { PrismaCompanyMapper } from '@/infra/database/prisma/mappers/prisma-company-mapper';

export function makeCompany(
  override: Partial<CompanyProps> = {},
  id?: UniqueEntityID,
) {
  const company = Company.create(
    {
      name: faker.person.fullName(),
      phone: faker.phone.number(),
      email: faker.internet.email(),
      cnpj: cnpj.generate(),
      address: faker.location.streetAddress(),
      city: faker.location.city(),
      country: faker.location.country(),
      latitude: faker.location.latitude(),
      longitude: faker.location.longitude(),
      postalCode: faker.location.zipCode(),
      state: faker.location.state(),
      ...override,
    },
    id,
  );

  return company;
}

@Injectable()
export class CompanyFactory {
  constructor(private prisma: PrismaService) {}

  async makePrismaCompany(data: Partial<CompanyProps> = {}): Promise<Company> {
    const company = makeCompany(data);

    await this.prisma.company.create({
      data: PrismaCompanyMapper.toPrisma(company),
    });

    return company;
  }
}
