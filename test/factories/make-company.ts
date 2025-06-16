import { Amount } from '@/core/entities/amount';
import { UniqueEntityID } from '@/core/entities/unique-entity-id';
import { Company, CompanyProps } from '@/domain/enterprise/entities/company';
import { PrismaCompanyMapper } from '@/infra/database/prisma/mappers';
import { PrismaService } from '@/infra/database/prisma/prisma.service';
import { faker } from '@faker-js/faker';
import { Injectable } from '@nestjs/common';
import { cnpj } from 'cpf-cnpj-validator';

export function makeCompany(
  override: Partial<CompanyProps> = {},
  id?: UniqueEntityID,
) {
  const company = Company.create(
    {
      name: faker.person.fullName(),
      phone: faker.helpers.fromRegExp('+[0-9]{11,13}'),
      email: faker.internet.email(),
      cnpj: cnpj.generate(),
      address: faker.location.streetAddress(),
      addressNumber: faker.location.buildingNumber(),
      neighborhood: faker.location.city(),
      city: faker.location.city(),
      country: faker.location.country(),
      latitude: faker.location.latitude(),
      longitude: faker.location.longitude(),
      postalCode: faker.location.zipCode(),
      state: faker.location.state(),
      tax: new Amount({
        amount: faker.helpers.rangeToNumber({ min: 100, max: 99999 }),
      }),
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
      data: new PrismaCompanyMapper().toPrisma(company),
    });

    return company;
  }
}
