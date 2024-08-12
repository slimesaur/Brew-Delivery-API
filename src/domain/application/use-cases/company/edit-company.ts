import { Injectable } from '@nestjs/common';

import { Either, left, right } from '@/core/either';
import { Company, Email } from '@/domain/enterprise/entities';

import { CompaniesRepository } from '../../repositories';

import {
  CompanyAlreadyExistsError,
  EmailBadFormattedError,
  ResourceNotFoundError,
} from '@/core/errors';

interface EditCompanyUseCaseRequest {
  companyId: string;
  name?: string;
  cnpj?: string;
  phone?: string;
  email?: string;
  address?: string;
  city?: string;
  state?: string;
  country?: string;
  postalCode?: string;
  latitude?: number;
  longitude?: number;
  isOpen?: boolean;
}

type EditCompanyUseCaseResponse = Either<
  CompanyAlreadyExistsError | EmailBadFormattedError | ResourceNotFoundError,
  {
    company: Company;
  }
>;

@Injectable()
export class EditCompanyUseCase {
  constructor(private companiesRepository: CompaniesRepository) {}

  async execute({
    companyId,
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
    isOpen,
  }: EditCompanyUseCaseRequest): Promise<EditCompanyUseCaseResponse> {
    const company = await this.companiesRepository.findById(companyId);

    if (!company) {
      return left(new ResourceNotFoundError());
    }

    const emailParsed = Email.create(email || company.email);

    if (emailParsed.isLeft()) {
      return left(emailParsed.value);
    }

    if (cnpj) {
      const companyWithCnpj = await this.companiesRepository.findByCnpj(cnpj);

      if (companyWithCnpj && companyWithCnpj.id !== company.id) {
        return left(new CompanyAlreadyExistsError(cnpj));
      }
    }

    company.name = name || company.name;
    company.cnpj = cnpj || company.cnpj;
    company.phone = phone || company.phone;
    company.email = emailParsed.value.value;
    company.address = address || company.address;
    company.city = city || company.city;
    company.state = state || company.state;
    company.country = country || company.country;
    company.postalCode = postalCode || company.postalCode;
    company.latitude = latitude || company.latitude;
    company.longitude = longitude || company.longitude;
    company.isOpen = isOpen ?? company.isOpen;

    await this.companiesRepository.save(company);

    return right({
      company,
    });
  }
}
