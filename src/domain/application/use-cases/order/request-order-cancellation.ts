import { Either, left, right } from '@/core/either';
import {
  ResourceNotFoundError,
  UserWithoutPermissionError,
  BadError,
} from '@/core/errors';
import { Injectable } from '@nestjs/common';

import { ExternalIntegration } from '../../integrations';
import { OrdersRepository, UsersRepository } from '../../repositories';

interface RequestOrderCancellationUseCaseRequest {
  userId: string;
  orderId: string;
  reason: {
    reason: string;
    cancellationCode: string;
  };
}

type RequestOrderCancellationUseCaseResponse = Either<
  ResourceNotFoundError | UserWithoutPermissionError | BadError,
  void
>;

@Injectable()
export class RequestOrderCancellationUseCase {
  constructor(
    private usersRepository: UsersRepository,
    private ordersRepository: OrdersRepository,
    private integration: ExternalIntegration,
  ) {}

  async execute({
    orderId,
    userId,
    reason,
  }: RequestOrderCancellationUseCaseRequest): Promise<RequestOrderCancellationUseCaseResponse> {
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

    if (
      order.get('status') === 'CANCELLED' ||
      order.get('status') === 'REJECTED'
    ) {
      return left(new BadError('O pedido já foi cancelado anteriormente.'));
    }

    await this.integration.requestOrderCancellation(
      order.get('provider'),
      order.get('externalId') || order.id.toString(),
      reason,
    );

    order.cancel(user.id, reason.reason);

    await this.ordersRepository.save(order);

    return right(undefined);
  }
}
