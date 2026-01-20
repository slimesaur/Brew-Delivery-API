import { Either, left, right } from '@/core/either';
import { ResourceNotFoundError } from '@/core/errors';
import { Company } from '@/domain/enterprise/entities';
import {
  PaymentSettings,
  PaymentSettingsProps,
} from '@/domain/enterprise/entities/value-objects';
import { Injectable } from '@nestjs/common';

import { CompaniesRepository } from '../../repositories';

interface UpdateCompanyPaymentSettingsUseCaseRequest {
  companyId: string;
  paymentSettings: PaymentSettingsProps | null;
}

type UpdateCompanyPaymentSettingsUseCaseResponse = Either<
  ResourceNotFoundError,
  { company: Company }
>;

@Injectable()
export class UpdateCompanyPaymentSettingsUseCase {
  constructor(private companiesRepository: CompaniesRepository) {}

  async execute({
    companyId,
    paymentSettings,
  }: UpdateCompanyPaymentSettingsUseCaseRequest): Promise<UpdateCompanyPaymentSettingsUseCaseResponse> {
    const company = await this.companiesRepository.findById(companyId);

    if (!company) {
      return left(new ResourceNotFoundError('Company', companyId));
    }

    company.update({
      paymentSettings: paymentSettings
        ? PaymentSettings.create(paymentSettings)
        : null,
    });

    await this.companiesRepository.save(company);

    return right({ company });
  }
}
