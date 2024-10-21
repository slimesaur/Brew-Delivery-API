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
  foodyToken?: string;
  foodyWebhook?: string;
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
    foodyToken,
    foodyWebhook,
  }: EditCompanyUseCaseRequest): Promise<EditCompanyUseCaseResponse> {
    const company = await this.companiesRepository.findById(companyId);

    if (!company) {
      return left(new ResourceNotFoundError('id', companyId));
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
      name: name,
      cnpj: cnpj,
      phone: phone,
      email: emailParsed.value.value,
      address: address,
      city: city,
      state: state,
      country: country,
      postalCode: postalCode,
      latitude: latitude,
      longitude: longitude,
      isOpen: isOpen,
      foodyToken: foodyToken,
      foodyWebhook: foodyWebhook,
    });

    await this.companiesRepository.save(company);

    return right({
      company,
    });
  }
}
