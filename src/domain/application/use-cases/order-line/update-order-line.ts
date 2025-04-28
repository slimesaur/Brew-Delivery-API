import { Either, left, right } from '@/core/either';
import { UniqueEntityID } from '@/core/entities/unique-entity-id';
import {
  BadError,
  ResourceNotFoundError,
  UserWithoutPermissionError,
} from '@/core/errors';
import { Order } from '@/domain/enterprise/entities';
import { Injectable } from '@nestjs/common';

import { DeliveryService } from '../../delivery';
import { OrderChannelIntegration } from '../../integrations';
import {
  CompaniesRepository,
  OrdersRepository,
  UsersRepository,
} from '../../repositories';

interface AcceptOrderUseCaseRequest {
  userId: string;
  orderId: string;
  lineId: string;
  data: any;
}

type AcceptOrderUseCaseResponse = Either<
  ResourceNotFoundError | UserWithoutPermissionError,
  {
    order: Order;
  }
>;

@Injectable()
export class UpdateOrderLineUseCase {
  constructor(
    private companiesRepository: CompaniesRepository,
    private ordersRepository: OrdersRepository,
    private usersRepository: UsersRepository,
    private orderChannel: OrderChannelIntegration,
    private delivery: DeliveryService,
  ) {}

  async execute({
    orderId,
    userId,
    lineId,
    data,
  }: AcceptOrderUseCaseRequest): Promise<AcceptOrderUseCaseResponse> {
    const order = await this.ordersRepository.findById(orderId);

    if (!order) {
      return left(new ResourceNotFoundError('order_id', userId));
    }

    const user = await this.usersRepository.findById(userId);

    if (!user) {
      return left(new ResourceNotFoundError('user_id', userId));
    }

    const company = await this.companiesRepository.findById(
      order.get('companyId').toString(),
    );

    if (!company) {
      return left(
        new ResourceNotFoundError(
          'company_id',
          order.get('companyId').toString(),
        ),
      );
    }

    if (!user.isAdmin && !user.companyId?.equals(company.id)) {
      return left(new UserWithoutPermissionError());
    }

    if (order.get('status') !== 'APPROVED') {
      return left(
        new BadError(
          'Não é possível alterar pedidos que não estejam em estágio de produção',
        ),
      );
    }

    const lines = order.get('lines').getItems();

    const id = new UniqueEntityID(lineId);

    const line = lines.find((line) => line.id.equals(id));

    if (!line) {
      return left(new ResourceNotFoundError('item_id', lineId));
    }

    const result = await this.orderChannel.editItem(
      order.get('provider'),
      order,
      line.get('externalId') || '',
      data,
    );

    if (result.isLeft()) {
      return left(result.value);
    }

    const linesParsed = lines.map((l) => {
      if (l.id.equals(id)) l.update(data);

      return l;
    });

    order.get('lines').update(linesParsed);

    await this.ordersRepository.save(order);

    return right({ order });
  }
}
