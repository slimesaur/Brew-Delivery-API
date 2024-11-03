import { Either, left, right } from '@/core/either';
import {
  AlreadyExistsError,
  EmailBadFormattedError,
  ResourceNotFoundError,
} from '@/core/errors';
import { Company, Email } from '@/domain/enterprise/entities';
import { Injectable } from '@nestjs/common';

import { CompaniesRepository } from '../../repositories';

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
  tax?: number;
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
    tax,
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

      if (companyWithCnpj && !companyWithCnpj.id.equals(company.id)) {
        return left(new AlreadyExistsError('Company', cnpj));
      }
    }

    const taxParsed = company.get('tax');

    if (typeof tax === 'number') {
      taxParsed.set({ amount: tax });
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
      tax: taxParsed,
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
