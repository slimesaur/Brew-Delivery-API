import { Either, left, right } from '@/core/either';
import {
  BadError,
  ResourceNotFoundError,
  UserWithoutPermissionError,
} from '@/core/errors';
import { Order } from '@/domain/enterprise/entities';
import { Injectable } from '@nestjs/common';

import { ExternalIntegration } from '../../integrations';
import { OrdersRepository, UsersRepository } from '../../repositories';

interface AcceptOrderUseCaseRequest {
  orderId: string;
  userId: string;
}

type AcceptOrderUseCaseResponse = Either<
  ResourceNotFoundError | UserWithoutPermissionError,
  {
    order: Order;
  }
>;

@Injectable()
export class AcceptOrderUseCase {
  constructor(
    private ordersRepository: OrdersRepository,
    private usersRepository: UsersRepository,
    private integration: ExternalIntegration,
  ) {}

  async execute({
    orderId,
    userId,
  }: AcceptOrderUseCaseRequest): Promise<AcceptOrderUseCaseResponse> {
    const order = await this.ordersRepository.findById(orderId);

    if (!order) {
      return left(new ResourceNotFoundError('order_id', userId));
    }

    const user = await this.usersRepository.findById(userId);

    if (!user) {
      return left(new ResourceNotFoundError('user_id', userId));
    }

    if (!user.isAdmin && !user.companyId?.equals(order.get('companyId'))) {
      return left(new UserWithoutPermissionError());
    }

    if (order.get('status') !== 'PENDING') {
      return left(
        new BadError(
          'Não é possível aprovar pedidos que não estejam como pendentes',
        ),
      );
    }

    await this.integration.confirmOrder(
      order.get('provider'),
      order.get('externalId') || order.id.toString(),
    );

    await this.integration.startOrderPreparation(
      order.get('provider'),
      order.get('externalId') || order.id.toString(),
    );

    order.approve(user.id);

    await this.ordersRepository.save(order);

    return right({ order });
  }
}
