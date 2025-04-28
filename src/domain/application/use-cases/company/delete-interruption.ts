import { Either, left, right } from '@/core/either';
import {
  ResourceNotFoundError,
  UserWithoutPermissionError,
} from '@/core/errors';
import { Company, OrderProvider } from '@/domain/enterprise/entities';
import { Injectable } from '@nestjs/common';

import { OrderChannelIntegration } from '../../integrations';
import { UsersRepository, CompaniesRepository } from '../../repositories';

interface DeleteInterruptionUseCaseRequest {
  provider: OrderProvider;
  userId: string;
  companyId?: string;
  interruptionId: string;
}

type DeleteInterruptionUseCaseResponse = Either<
  ResourceNotFoundError | UserWithoutPermissionError,
  void
>;

@Injectable()
export class DeleteInterruptionUseCase {
  constructor(
    private usersRepository: UsersRepository,
    private companiesRepository: CompaniesRepository,
    private orderChannel: OrderChannelIntegration,
  ) {}

  async execute({
    provider,
    companyId,
    userId,
    interruptionId,
  }: DeleteInterruptionUseCaseRequest): Promise<DeleteInterruptionUseCaseResponse> {
    const user = await this.usersRepository.findById(userId);

    if (!user) {
      return left(new ResourceNotFoundError('user_id', userId));
    }

    let company: Company | null;

    if (user.isAdmin) {
      if (!companyId) {
        return left(new ResourceNotFoundError('company_id', ''));
      }

      company = await this.companiesRepository.findById(companyId);
    } else {
      const companyId = user.get('companyId')?.toString();

      if (!companyId) {
        return left(new ResourceNotFoundError('company_id', ''));
      }

      company = await this.companiesRepository.findById(companyId);
    }

    if (!company || !company.get('ifoodId')) {
      return left(new ResourceNotFoundError('company_id', ''));
    }

    if (!user.isAdmin && !user.companyId?.equals(company.id)) {
      return left(new UserWithoutPermissionError());
    }

    const result = await this.orderChannel.deleteInterruption(
      provider,
      company.get('ifoodId') || '',
      interruptionId,
    );

    if (result.isLeft()) {
      return left(result.value);
    }

    return right(undefined);
  }
}
