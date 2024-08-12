import { Injectable } from '@nestjs/common';

import { Either, left, right } from '@/core/either';
import { Company, Email } from '@/domain/enterprise/entities';

import { CompaniesRepository } from '../../repositories';

import {
  CompanyAlreadyExistsError,
  EmailBadFormattedError,
} from '@/core/errors';

interface RegisterCompanyUseCaseRequest {
  name: string;
  cnpj: string;
  phone: string;
  email: string;
  address: string;
  city: string;
  state: string;
  country: string;
  postalCode: string;
  latitude: number;
  longitude: number;
}

type RegisterCompanyUseCaseResponse = Either<
  CompanyAlreadyExistsError | EmailBadFormattedError,
  {
    company: Company;
  }
>;

@Injectable()
export class RegisterCompanyUseCase {
  constructor(private companiesRepository: CompaniesRepository) {}

  async execute({
    name,
    cnpj,
    phone,
    email,
    address,
    city,
    state,
    country,
    postalCode,
    latitude,
    longitude,
  }: RegisterCompanyUseCaseRequest): Promise<RegisterCompanyUseCaseResponse> {
    const companyWithCnpj = await this.companiesRepository.findByCnpj(cnpj);

    if (companyWithCnpj) {
      return left(new CompanyAlreadyExistsError(cnpj));
    }

    const emailParsed = Email.create(email);

    if (emailParsed.isLeft()) {
      return left(emailParsed.value);
    }

    const company = Company.create({
      name,
      cnpj,
      phone,
      email,
      address,
      city,
      state,
      country,
      postalCode,
      latitude,
      longitude,
    });

    await this.companiesRepository.create(company);

    return right({
      company,
    });
  }
}
