import { Injectable } from '@nestjs/common';

import { Either, left, right } from '@/core/either';
import { Company, Email } from '@/domain/enterprise/entities';

import { CompaniesRepository } from '../../repositories';

import {
  AlreadyExistsError,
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
  AlreadyExistsError | EmailBadFormattedError | ResourceNotFoundError,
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

    const emailParsed = Email.create(email || company.get('email'));

    if (emailParsed.isLeft()) {
      return left(emailParsed.value);
    }

    if (cnpj) {
      const companyWithCnpj = await this.companiesRepository.findByCnpj(cnpj);

      if (companyWithCnpj && companyWithCnpj.id !== company.id) {
        return left(new AlreadyExistsError('Company', cnpj));
      }
    }

    company.update({
      name: name || company.get('name'),
      cnpj: cnpj || company.get('cnpj'),
      phone: phone || company.get('phone'),
      email: emailParsed.value.value,
      address: address || company.get('address'),
      city: city || company.get('city'),
      state: state || company.get('state'),
      country: country || company.get('country'),
      postalCode: postalCode || company.get('postalCode'),
      latitude: latitude || company.get('latitude'),
      longitude: longitude || company.get('longitude'),
      isOpen: isOpen ?? company.get('isOpen'),
    });

    await this.companiesRepository.save(company);

    return right({
      company,
    });
  }
}
