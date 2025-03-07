import { Either, left, right } from '@/core/either';
import {
  ResourceNotFoundError,
  UserWithoutPermissionError,
} from '@/core/errors';
import { Injectable } from '@nestjs/common';

import { ExternalIntegration } from '../../integrations';
import { UsersRepository, OrdersRepository } from '../../repositories';

interface RejectDisputeUseCaseRequest {
  userId: string;
  orderId: string;
  disputeId: string;
}

type RejectDisputeUseCaseResponse = Either<
  ResourceNotFoundError | UserWithoutPermissionError,
  void
>;

@Injectable()
export class RejectDisputeUseCase {
  constructor(
    private usersRepository: UsersRepository,
    private ordersRepository: OrdersRepository,
    private integration: ExternalIntegration,
  ) {}

  async execute({
    orderId,
    disputeId,
    userId,
  }: RejectDisputeUseCaseRequest): Promise<RejectDisputeUseCaseResponse> {
    const user = await this.usersRepository.findById(userId);

    if (!user) {
      return left(new ResourceNotFoundError('user_id', userId));
    }

    const order = await this.ordersRepository.findById(orderId);

    if (!order) {
      return left(new ResourceNotFoundError('order_id', orderId));
    }

    if (!user.isAdmin && !user.companyId?.equals(order.get('companyId'))) {
      return left(new UserWithoutPermissionError());
    }

    await this.integration.rejectDispute(order.get('provider'), disputeId);

    return right(undefined);
  }
}
