import { Either, left, right } from '@/core/either';
import {
  ResourceNotFoundError,
  UserWithoutPermissionError,
} from '@/core/errors';
import { Injectable } from '@nestjs/common';

import { OrderChannelIntegration } from '../../integrations';
import { UsersRepository, OrdersRepository } from '../../repositories';

interface AcceptDisputeUseCaseRequest {
  userId: string;
  orderId: string;
  disputeId: string;
}

type AcceptDisputeUseCaseResponse = Either<
  ResourceNotFoundError | UserWithoutPermissionError,
  void
>;

@Injectable()
export class AcceptDisputeUseCase {
  constructor(
    private usersRepository: UsersRepository,
    private ordersRepository: OrdersRepository,
    private orderChannel: OrderChannelIntegration,
  ) {}

  async execute({
    orderId,
    disputeId,
    userId,
  }: AcceptDisputeUseCaseRequest): Promise<AcceptDisputeUseCaseResponse> {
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

    await this.orderChannel.acceptDispute(order.get('provider'), disputeId);

    return right(undefined);
  }
}
