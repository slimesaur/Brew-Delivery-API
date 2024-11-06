import { Either, left, right } from '@/core/either';
import {
  ResourceNotFoundError,
  UserWithoutPermissionError,
} from '@/core/errors';
import { Company } from '@/domain/enterprise/entities';
import { Injectable } from '@nestjs/common';

import { CompaniesRepository, UsersRepository } from '../../repositories';

interface ToggleStatusCompanyUseCaseRequest {
  companyId: string;
  userId: string;
}

type ToggleStatusCompanyUseCaseResponse = Either<
  ResourceNotFoundError | UserWithoutPermissionError,
  {
    company: Company;
  }
>;

@Injectable()
export class ToggleStatusCompanyUseCase {
  constructor(
    private companiesRepository: CompaniesRepository,
    private usersRepository: UsersRepository,
  ) {}

  async execute({
    companyId,
    userId,
  }: ToggleStatusCompanyUseCaseRequest): Promise<ToggleStatusCompanyUseCaseResponse> {
    const company = await this.companiesRepository.findById(companyId);

    if (!company) {
      return left(new ResourceNotFoundError('id', companyId));
    }

    const user = await this.usersRepository.findById(userId);

    if (!user) {
      return left(new ResourceNotFoundError('id', userId));
    }

    if (!user.isAdmin && !user.companyId?.equals(company.id)) {
      return left(new UserWithoutPermissionError());
    }

    company.toggleStatus();

    await this.companiesRepository.save(company);

    return right({
      company,
    });
  }
}
