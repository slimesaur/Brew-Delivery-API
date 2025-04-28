import { Either, left, right } from '@/core/either';
import {
  ResourceNotFoundError,
  UserWithoutPermissionError,
  BadError,
} from '@/core/errors';
import { Injectable } from '@nestjs/common';

import { OrderChannelIntegration } from '../../integrations';
import { OrdersRepository, UsersRepository } from '../../repositories';

interface RejectOrderUseCaseRequest {
  userId: string;
  orderId: string;
  reason: {
    reason: string;
    cancellationCode: string;
  };
}

type RejectOrderUseCaseResponse = Either<
  ResourceNotFoundError | UserWithoutPermissionError | BadError,
  void
>;

@Injectable()
export class RejectOrderUseCase {
  constructor(
    private usersRepository: UsersRepository,
    private ordersRepository: OrdersRepository,
    private orderChannel: OrderChannelIntegration,
  ) {}

  async execute({
    orderId,
    userId,
    reason,
  }: RejectOrderUseCaseRequest): Promise<RejectOrderUseCaseResponse> {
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
      !['DRAFT', 'PENDING_PAYMENT', 'PROCESSING_PAYMENT', 'PENDING'].includes(
        order.get('status'),
      )
    ) {
      return left(
        new BadError('Só é possível rejeitar pedidos com status de PENDENTE'),
      );
    }

    const result = await this.orderChannel.requestOrderCancellation(
      order.get('provider'),
      order,
      reason,
    );

    if (result.isLeft()) {
      return left(result.value);
    }

    order.reject(user.id, reason.reason);

    await this.ordersRepository.save(order);

    return right(undefined);
  }
}
