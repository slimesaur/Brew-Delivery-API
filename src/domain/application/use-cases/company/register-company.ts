import { Either, left, right } from '@/core/either';
import { Amount } from '@/core/entities/amount';
import {
  AlreadyExistsError,
  DocumentInvalid,
  EmailBadFormattedError,
  PhoneBadFormattedError,
} from '@/core/errors';
import { Company, Email, Phone } from '@/domain/enterprise/entities';
import { Injectable } from '@nestjs/common';

import { CompaniesRepository } from '../../repositories';
import { DocumentValidator } from '../../validator';

interface RegisterCompanyUseCaseRequest {
  name: string;
  shortName?: string;
  cnpj: string;
  phone: string;
  email: string;
  address: string;
  addressNumber: string;
  neighborhood: string;
  city: string;
  state: string;
  country: string;
  postalCode: string;
  latitude: number;
  longitude: number;
  tax: number;
  ifoodId?: string;
  ifoodUseDelivery?: boolean;
}

type RegisterCompanyUseCaseResponse = Either<
  | AlreadyExistsError
  | EmailBadFormattedError
  | PhoneBadFormattedError
  | DocumentInvalid,
  {
    company: Company;
  }
>;

@Injectable()
export class RegisterCompanyUseCase {
  constructor(
    private companiesRepository: CompaniesRepository,
    private documentValidator: DocumentValidator,
  ) {}

  async execute({
    name,
    shortName,
    cnpj,
    phone,
    email,
    address,
    addressNumber,
    neighborhood,
    city,
    state,
    country,
    postalCode,
    latitude,
    longitude,
    tax,
    ifoodId,
    ifoodUseDelivery,
  }: RegisterCompanyUseCaseRequest): Promise<RegisterCompanyUseCaseResponse> {
    const companyWithCnpj = await this.companiesRepository.findByCnpj(cnpj);

    if (companyWithCnpj) {
      return left(new AlreadyExistsError('Company', cnpj));
    }

    const emailParsed = Email.create(email);

    if (emailParsed.isLeft()) {
      return left(emailParsed.value);
    }

    const phoneParsed = Phone.create(phone);

    if (phoneParsed.isLeft()) {
      return left(phoneParsed.value);
    }

    const documentValidation = await this.documentValidator.check(cnpj);

    if (!documentValidation.success) {
      return left(new DocumentInvalid(cnpj));
    }

    const taxParsed = new Amount({ amount: tax });

    const company = Company.create({
      name,
      shortName,
      cnpj,
      email: emailParsed.value.value,
      phone: phoneParsed.value.value,
      address,
      addressNumber,
      neighborhood,
      city,
      state,
      country,
      postalCode,
      latitude,
      longitude,
      tax: taxParsed,
      ifoodId,
      ifoodUseDelivery,
    });

    await this.companiesRepository.create(company);

    return right({
      company,
    });
  }
}
