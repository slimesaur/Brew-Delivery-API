import { Either, left, right } from '@/core/either';
import {
  ResourceNotFoundError,
  UserWithoutPermissionError,
} from '@/core/errors';
import { Company, OrderProvider } from '@/domain/enterprise/entities';
import { Injectable } from '@nestjs/common';

import { OrderChannelIntegration } from '../../integrations';
import { UsersRepository, CompaniesRepository } from '../../repositories';

interface GetCompanyStatusUseCaseRequest {
  provider: OrderProvider;
  userId: string;
  companyId?: string;
}

type GetCompanyStatusUseCaseResponse = Either<
  ResourceNotFoundError | UserWithoutPermissionError,
  {
    status: any;
  }
>;

@Injectable()
export class GetCompanyStatusUseCase {
  constructor(
    private usersRepository: UsersRepository,
    private companiesRepository: CompaniesRepository,
    private orderChannel: OrderChannelIntegration,
  ) {}

  async execute({
    provider,
    companyId,
    userId,
  }: GetCompanyStatusUseCaseRequest): Promise<GetCompanyStatusUseCaseResponse> {
    const user = await this.usersRepository.findById(userId);

    if (!user) {
      return left(new ResourceNotFoundError('user_id', userId));
    }

    let company: Company | null;

    if (user.isAdmin) {
      if (!companyId) return left(new ResourceNotFoundError('company_id', ''));

      company = await this.companiesRepository.findById(companyId);
    } else {
      const companyId = user.get('companyId')?.toString();

      if (!companyId) return left(new ResourceNotFoundError('company_id', ''));

      company = await this.companiesRepository.findById(companyId);
    }

    if (!company || !company.get('ifoodId'))
      return left(new ResourceNotFoundError('company_id', ''));

    if (!user.isAdmin && !user.companyId?.equals(company.id)) {
      return left(new UserWithoutPermissionError());
    }

    const status = await this.orderChannel.getCompanyStatus(
      provider,
      company.get('ifoodId') || '',
    );

    if (status.isLeft()) {
      return left(status.value);
    }

    return right({ status: status.value });
  }
}
