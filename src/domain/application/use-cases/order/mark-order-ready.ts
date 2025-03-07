import { Either, left, right } from '@/core/either';
import {
  ResourceNotFoundError,
  UserWithoutPermissionError,
  BadError,
} from '@/core/errors';
import { Injectable } from '@nestjs/common';

import { ExternalIntegration } from '../../integrations';
import { OrdersRepository, UsersRepository } from '../../repositories';

interface MarkOrderReadyUseCaseRequest {
  userId: string;
  orderId: string;
}

type MarkOrderReadyUseCaseResponse = Either<
  ResourceNotFoundError | UserWithoutPermissionError | BadError,
  void
>;

@Injectable()
export class MarkOrderReadyUseCase {
  constructor(
    private usersRepository: UsersRepository,
    private ordersRepository: OrdersRepository,
    private integration: ExternalIntegration,
  ) {}

  async execute({
    orderId,
    userId,
  }: MarkOrderReadyUseCaseRequest): Promise<MarkOrderReadyUseCaseResponse> {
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

    if (order.get('status') !== 'APPROVED') {
      return right(undefined);
    }

    await this.integration.markOrderReady(
      order.get('provider'),
      order.get('externalId') || order.id.toString(),
    );

    order.markAsReady();

    await this.ordersRepository.save(order);

    return right(undefined);
  }
}
