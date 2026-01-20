import { Either, left, right } from '@/core/either';
import {
  ResourceNotFoundError,
  UserWithoutPermissionError,
  BadError,
} from '@/core/errors';
import { Injectable } from '@nestjs/common';

import { OrderChannelIntegration } from '../../integrations';
import { OrdersRepository, UsersRepository } from '../../repositories';

interface CompleteOrderUseCaseRequest {
  userId: string;
  orderId: string;
}

type CompleteOrderUseCaseResponse = Either<
  ResourceNotFoundError | UserWithoutPermissionError | BadError,
  void
>;

@Injectable()
export class CompleteOrderUseCase {
  constructor(
    private usersRepository: UsersRepository,
    private ordersRepository: OrdersRepository,
    private orderChannel: OrderChannelIntegration,
  ) {}

  async execute({
    orderId,
    userId,
  }: CompleteOrderUseCaseRequest): Promise<CompleteOrderUseCaseResponse> {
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

    if (order.get('status') !== 'DELIVERING') {
      return left(
        new BadError(
          'order_invalid_status',
          `Order must be in DELIVERING status to be completed. Current status: ${order.get('status')}`,
        ),
      );
    }

    order.addEvent({
      code: 'ORDER_COMPLETED_MANUALLY',
      name: 'Pedido completado manualmente',
      description: `Pedido foi marcado como concluído manualmente pelo usuário ${user.get('name')} (${userId})`,
      processed: true,
      metadata: {
        userId,
        userName: user.get('name'),
        completedAt: new Date().toISOString(),
      },
    });

    const result = await this.orderChannel.markOrderDelivered(
      order.get('provider'),
      order,
    );

    if (result.isLeft()) {
      return left(result.value);
    }

    order.finish();

    await this.ordersRepository.save(order);

    return right(undefined);
  }
}
