import { Either, left, right } from '@/core/either';
import { ResourceNotFoundError } from '@/core/errors';
import { Company } from '@/domain/enterprise/entities';
import {
  OperatingHours,
  OperatingHoursProps,
} from '@/domain/enterprise/entities/value-objects';
import { Injectable } from '@nestjs/common';

import { CompaniesRepository } from '../../repositories';

interface UpdateCompanyOperatingHoursUseCaseRequest {
  companyId: string;
  operatingHours: OperatingHoursProps | null;
}

type UpdateCompanyOperatingHoursUseCaseResponse = Either<
  ResourceNotFoundError,
  { company: Company }
>;

@Injectable()
export class UpdateCompanyOperatingHoursUseCase {
  constructor(private companiesRepository: CompaniesRepository) {}

  async execute({
    companyId,
    operatingHours,
  }: UpdateCompanyOperatingHoursUseCaseRequest): Promise<UpdateCompanyOperatingHoursUseCaseResponse> {
    const company = await this.companiesRepository.findById(companyId);

    if (!company) {
      return left(new ResourceNotFoundError('Company', companyId));
    }

    company.update({
      operatingHours: operatingHours
        ? OperatingHours.create(operatingHours)
        : null,
    });

    await this.companiesRepository.save(company);

    return right({ company });
  }
}
