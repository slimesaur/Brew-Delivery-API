import { Either, left, right } from '@/core/either';
import {
  ResourceNotFoundError,
  UserWithoutPermissionError,
} from '@/core/errors';
import { Injectable } from '@nestjs/common';

import { OrderChannelIntegration } from '../../integrations';
import { OrdersRepository, UsersRepository } from '../../repositories';

interface ListCancellationReasonsUseCaseRequest {
  userId: string;
  orderId: string;
}

type ListCancellationReasonsUseCaseResponse = Either<
  ResourceNotFoundError | UserWithoutPermissionError,
  {
    reasons: Array<{
      cancelCodeId: string;
      description: string;
    }>;
  }
>;

@Injectable()
export class ListCancellationReasonsUseCase {
  constructor(
    private usersRepository: UsersRepository,
    private ordersRepository: OrdersRepository,
    private orderChannel: OrderChannelIntegration,
  ) {}

  async execute({
    orderId,
    userId,
  }: ListCancellationReasonsUseCaseRequest): Promise<ListCancellationReasonsUseCaseResponse> {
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

    const reasons = await this.orderChannel.listCancellationReasons(
      order.get('provider'),
      order,
    );

    if (reasons.isLeft()) {
      return left(reasons.value);
    }

    return right({ reasons: reasons.value });
  }
}
