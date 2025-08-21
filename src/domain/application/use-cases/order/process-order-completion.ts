import { Either, left, right } from '@/core/either';
import {
  BadError,
  ResourceNotFoundError,
  UserWithoutPermissionError,
} from '@/core/errors';
import { Order } from '@/domain/enterprise/entities';
import { Injectable } from '@nestjs/common';

import {
  OrderCompletionIntegration,
  OrderCompletionFeature,
} from '../../integrations';
import { OrdersRepository, UsersRepository } from '../../repositories';

interface ProcessOrderCompletionUseCaseRequest {
  userId: string;
  orderId: string;
  feature: OrderCompletionFeature;
}

type ProcessOrderCompletionUseCaseResponse = Either<
  ResourceNotFoundError | BadError | UserWithoutPermissionError,
  {
    order: Order;
  }
>;

@Injectable()
export class ProcessOrderCompletionUseCase {
  constructor(
    private ordersRepository: OrdersRepository,
    private orderCompletionIntegration: OrderCompletionIntegration,
    private usersRepository: UsersRepository,
  ) {}

  async execute({
    orderId,
    userId,
    feature,
  }: ProcessOrderCompletionUseCaseRequest): Promise<ProcessOrderCompletionUseCaseResponse> {
    const order = await this.ordersRepository.findById(orderId);

    if (!order) {
      return left(new ResourceNotFoundError('order_id', orderId));
    }

    const user = await this.usersRepository.findById(userId);

    if (!user) {
      return left(new ResourceNotFoundError('user_id', userId));
    }

    if (!user.isAdmin && !user.companyId?.equals(order.get('companyId'))) {
      return left(new UserWithoutPermissionError());
    }

    const validStatuses = ['APPROVED', 'DELIVERING', 'FINISHED'];

    if (!validStatuses.includes(order.get('status'))) {
      return left(
        new BadError(
          `Pedido com status ${order.get('status')} não pode ser processado`,
        ),
      );
    }

    if (!this.orderCompletionIntegration.features.includes(feature)) {
      return left(
        new BadError(`Feature ${feature} não é suportada por esta integração`),
      );
    }

    const result = await this.orderCompletionIntegration.process(
      order,
      feature,
    );

    await this.ordersRepository.save(result.order);

    if (!result.success) {
      return left(new BadError(result.message || 'Erro ao processar pedido'));
    }

    return right({ order: result.order });
  }
}
