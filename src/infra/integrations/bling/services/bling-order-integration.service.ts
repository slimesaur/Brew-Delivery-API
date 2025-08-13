import { Either, left, right } from '@/core/either';
import { Order } from '@/domain/enterprise/entities';
import { Injectable, Logger } from '@nestjs/common';
import axios, { AxiosInstance } from 'axios';

import { BlingService } from '../auth/bling.service';
import { Routes } from '../dtos';
import { BlingIntegrationError, BlingAuthenticationError } from '../errors';
import { OrderToBlingMapper } from '../mappers';

export interface BlingOrderResult {
  success: boolean;
  blingOrderId?: number;
  message?: string;
}

type BlingOrderEither<T> = Either<
  BlingIntegrationError | BlingAuthenticationError,
  T
>;

@Injectable()
export class BlingOrderIntegration {
  private readonly logger = new Logger(BlingOrderIntegration.name);
  private readonly api: AxiosInstance;

  constructor(
    private blingService: BlingService,
    private orderMapper: OrderToBlingMapper,
  ) {
    this.api = this.blingService.api;
  }

  async createOrder(order: Order): Promise<BlingOrderEither<BlingOrderResult>> {
    try {
      const token = await this.blingService.getOrdersToken(
        order.get('companyId')!.toString(),
      );

      if (!token.token) {
        return left(new BlingAuthenticationError('orders'));
      }

      // Converter Order para formato Bling usando o mapper
      const blingOrder = this.orderMapper.mapOrderToPedido(order);

      this.logger.log(`Creating order in Bling: ${order.id.toString()}`);

      const response = await this.api.post(Routes.ORDERS, blingOrder, {
        headers: {
          Authorization: `Bearer ${token.token}`,
          'Content-Type': 'application/json',
        },
      });

      const result: BlingOrderResult = {
        success: true,
        blingOrderId: response.data.id,
        message: 'Order created successfully in Bling',
      };

      this.logger.log(
        `Order created in Bling with ID: ${result.blingOrderId} for order: ${order.id.toString()}`,
      );

      return right(result);
    } catch (error) {
      this.logger.error(`Error creating order in Bling: ${error}`);

      if (axios.isAxiosError(error)) {
        return left(
          new BlingIntegrationError(
            `${error.response?.data?.message || error.message}`,
            error.response?.status || 500,
          ),
        );
      }

      return left(new BlingIntegrationError('Failed to create order in Bling'));
    }
  }

  async updateOrder(order: Order): Promise<BlingOrderEither<BlingOrderResult>> {
    try {
      const token = await this.blingService.getOrdersToken(
        order.get('companyId')!.toString(),
      );

      if (!token.token) {
        return left(new BlingAuthenticationError('orders'));
      }

      // TODO: Implementar forma de armazenar e recuperar blingOrderId
      const blingOrderId = order.get('externalId');

      if (!blingOrderId) {
        return left(new BlingIntegrationError('Bling order ID not found', 404));
      }

      const blingOrder = this.orderMapper.mapOrderToPedido(order);

      this.logger.log(`Updating order in Bling: ${blingOrderId}`);

      const response = await this.api.put(
        `/pedidos/${blingOrderId}`,
        blingOrder,
        {
          headers: {
            Authorization: `Bearer ${token.token}`,
            'Content-Type': 'application/json',
          },
        },
      );

      const result: BlingOrderResult = {
        success: true,
        blingOrderId: response.data.id,
        message: 'Order updated successfully in Bling',
      };

      this.logger.log(`Order updated in Bling: ${blingOrderId}`);

      return right(result);
    } catch (error) {
      this.logger.error(`Error updating order in Bling: ${error}`);

      if (axios.isAxiosError(error)) {
        return left(
          new BlingIntegrationError(
            `${error.response?.data?.message || error.message}`,
            error.response?.status || 500,
          ),
        );
      }

      return left(new BlingIntegrationError('Failed to update order in Bling'));
    }
  }
}
