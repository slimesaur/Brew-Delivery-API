import { Either, left, right } from '@/core/either';
import { Order } from '@/domain/enterprise/entities';
import { Injectable, Logger } from '@nestjs/common';
import axios from 'axios';

import { BlingService } from '../auth/bling.service';
import { BlingAccountType, Pedido, Routes } from '../dtos';
import {
  BlingAuthenticationError,
  BlingConfigurationError,
  BlingApiError,
  BlingIntegrationError,
} from '../errors';
import { OrderToBlingMapper } from '../mappers';
import { BlingUserService } from './bling-user.service';

export interface BlingConfig {
  payment: {
    id: number;
    name: string;
  };
  seller: {
    id: number;
    name: string;
  };
  blingId: string;
}

export type BlingOrderError =
  | BlingAuthenticationError
  | BlingConfigurationError
  | BlingApiError
  | BlingIntegrationError;

@Injectable()
export class BlingOrderService {
  private readonly logger = new Logger(BlingOrderService.name);

  constructor(
    private blingService: BlingService,
    private orderMapper: OrderToBlingMapper,
    private blingUserService: BlingUserService,
  ) {}

  async getOrCreateBlingOrder(
    order: Order,
    config: BlingConfig,
    metadataKey: string,
    token: string,
    accountType: BlingAccountType,
  ): Promise<Either<Order, Order>> {
    try {
      if (!token) {
        const error = new BlingAuthenticationError(accountType);
        order.addEvent({
          code: 'BLING_ORDER_AUTH_ERROR',
          name: 'Bling Authentication Error',
          description: error.message,
          processed: true,
          metadata: {
            blingId: config.blingId,
            timestamp: new Date().toISOString(),
          },
        });
        return left(order);
      }

      if (config.payment.id === -1 || config.seller.id === -1) {
        const error = new BlingConfigurationError();
        order.addEvent({
          code: 'BLING_ORDER_CONFIG_ERROR',
          name: 'Bling Configuration Error',
          description: error.message,
          processed: true,
          metadata: {
            blingId: config.blingId,
            paymentId: config.payment.id,
            sellerId: config.seller.id,
            timestamp: new Date().toISOString(),
          },
        });
        return left(order);
      }

      const metadata = order.get('metadata') || {};
      const result = metadata[metadataKey] || {};

      if (result.id) {
        return right(order);
      }

      let blingCustomerId: undefined | number;

      try {
        blingCustomerId = await this.blingUserService.getOrCreateBlingCustomer(
          order,
          metadataKey,
        );
      } catch (error) {
        const { event } = this.blingService.tryError(error);

        if (event) {
          order.addEvent({
            ...event,
            name: 'Error on generate customer in Bling',
            code: 'BLING_CUSTOMER_ERROR',
            metadata: {
              ...event.metadata,
              blingId: config.blingId,
            },
          });
        }
      }

      if (!blingCustomerId) return left(order);

      await this.fetchAndSetBlingProductIds(
        order,
        metadataKey,
        order.get('companyId').toString(),
        accountType,
      );

      const blingOrderId = await this.createBlingOrder(
        order,
        blingCustomerId,
        config,
        metadataKey,
        token,
      );

      result.id = blingOrderId;
      metadata[metadataKey] = result;

      order.update({
        metadata,
      });

      return right(order);
    } catch (error) {
      this.logger.error(
        `Error getting/creating Bling order for order ${order.get('displayId')}: ${error}`,
      );

      if (
        error instanceof BlingAuthenticationError ||
        error instanceof BlingConfigurationError ||
        error instanceof BlingApiError ||
        error instanceof BlingIntegrationError
      ) {
        return left(order);
      }

      const integrationError = new BlingIntegrationError(
        error instanceof Error ? error.message : 'Unknown error',
      );

      order.addEvent({
        code: 'BLING_ORDER_CONFIG_ERROR',
        name: 'Bling Configuration Error',
        description: 'Invalid payment or seller configuration',
        processed: true,
        metadata: {
          blingId: config.blingId,
          paymentId: config.payment.id,
          sellerId: config.seller.id,
          timestamp: new Date().toISOString(),
        },
      });

      return left(order);
    }
  }

  async fetchAndSetBlingProductIds(
    order: Order,
    metadataKey: string,
    companyId: string,
    accountType: BlingAccountType,
  ): Promise<void> {
    try {
      const lines = order.get('lines')?.getItems() || [];

      const skus = lines
        .map((line) => line.get('sku'))
        .filter((sku): sku is string => !!sku);

      if (!skus.length) {
        this.logger.warn(
          `Order ${order.get('displayId')}: No SKUs found in order lines`,
        );
        return;
      }

      const productsResponse = await this.blingService.getProducts(
        companyId,
        accountType,
        { sku: skus },
      );

      for (const line of lines) {
        const sku = line.get('sku');

        if (!sku) continue;

        const blingProduct = sku
          ? productsResponse.find((p) => p.sku === sku || p.name === sku)
          : undefined;

        const metadata = line.get('metadata') || {};
        const result = metadata[metadataKey] || {};

        if (blingProduct) {
          result.blingId = blingProduct.id;
          this.logger.log(
            `Order ${order.get('displayId')}: Mapped SKU ${sku} to Bling ID ${blingProduct.id}`,
          );
        } else {
          this.logger.warn(
            `Order ${order.get('displayId')}: No Bling product found for SKU ${sku}`,
          );
        }

        metadata[metadataKey] = result;

        line.update({ metadata });
      }
    } catch (error) {
      const { event, message } = this.blingService.tryError(error);

      if (event) {
        order.addEvent({
          ...event,
          name: 'Error fetching products in Bling',
          code: 'BLING_ORDER_FETCHING_PRODUCTS_ERROR',
          metadata: {
            ...event.metadata,
            blingId: metadataKey.replace('bling:', ''),
          },
        });
      }

      this.logger.error(
        `Order ${order.get('displayId')}: Error fetching Bling product IDs: ${message}`,
      );
    }
  }

  private async findExistingBlingOrder(
    customerId: number,
    blingOrder: Pedido,
    token: string,
  ): Promise<number | null> {
    try {
      const numeroPedidoCompra = blingOrder.numeroPedidoCompra;
      const data = blingOrder.data;
      const total = blingOrder.parcelas[0]?.valor || 0;

      this.logger.log(
        `Checking existing Bling order for numeroPedidoCompra: ${numeroPedidoCompra}`,
      );

      const listResponse = await this.blingService.api.get<{
        data: Array<{ id: number; data: string; total: number }>;
      }>(`${Routes.ORDERS}?contatoId=${customerId}`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      const orders = listResponse?.data?.data || [];

      if (!orders.length) {
        this.logger.log('No orders found for this customer in Bling');
        return null;
      }

      const matchingOrders = orders.filter(
        (order) => data.startsWith(order.data) && total === order.total,
      );

      if (!matchingOrders.length) {
        this.logger.log('No matching orders by date and total');
        return null;
      }

      for await (const order of matchingOrders) {
        try {
          const detailResponse = await this.blingService.api.get<{
            data: { id: number; numeroPedidoCompra: string };
          }>(`${Routes.ORDERS}/${order.id}`, {
            headers: {
              Authorization: `Bearer ${token}`,
            },
          });

          const orderDetail = detailResponse?.data?.data;

          if (
            orderDetail?.numeroPedidoCompra &&
            String(orderDetail.numeroPedidoCompra) ===
              String(numeroPedidoCompra)
          ) {
            this.logger.log(`Existing Bling order found with ID: ${order.id}`);
            return order.id;
          }
        } catch (detailError) {
          this.logger.warn(
            `Error fetching details for order ${order.id}, skipping`,
          );
          continue;
        }
      }

      return null;
    } catch (error) {
      this.logger.warn(
        `Error checking existing Bling orders: ${error instanceof Error ? error.message : 'Unknown error'}`,
      );
      return null;
    }
  }

  private async createBlingOrder(
    order: Order,
    customerId: number,
    config: BlingConfig,
    metadataKey: string,
    token: string,
  ): Promise<number> {
    try {
      const blingOrder = this.orderMapper.mapOrderToPedido(
        order,
        customerId,
        config.payment.id,
        config.seller.id,
        metadataKey,
      );

      const displayId = order.get('displayId');
      this.logger.log(`Order ${displayId}: Creating order in Bling`);

      const existingBlingOrderId = await this.findExistingBlingOrder(
        customerId,
        blingOrder,
        token,
      );

      if (existingBlingOrderId) {
        this.logger.log(
          `Order ${displayId}: Order already exists in Bling with ID: ${existingBlingOrderId}`,
        );

        // Adicionar evento de pedido existente
        order.addEvent({
          code: 'BLING_ORDER_ALREADY_EXISTS',
          name: 'Order already exists in Bling',
          description: `Order already exists in Bling with ID: ${existingBlingOrderId}`,
          processed: true,
          metadata: {
            blingId: config.blingId,
            existingOrderId: existingBlingOrderId,
            timestamp: new Date().toISOString(),
          },
        });

        return existingBlingOrderId;
      }

      const response = await this.blingService.api.post<{
        data: { id: number };
      }>(Routes.ORDERS, blingOrder, {
        headers: {
          Authorization: `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
      });

      const blingOrderId = response.data.data.id;

      this.logger.log(
        `Order ${order.get('displayId')}: Order created in Bling with ID: ${blingOrderId}`,
      );

      // Add success event
      order.addEvent({
        code: 'BLING_ORDER_CREATE_SUCCESS',
        name: 'Order created in Bling',
        description: `Order created successfully with ID: ${blingOrderId}`,
        processed: true,
        metadata: {
          blingId: config.blingId,
          payload: blingOrder,
          url: Routes.ORDERS,
          data: response.data.data,
          timestamp: new Date().toISOString(),
        },
      });

      return blingOrderId;
    } catch (error) {
      const { event, message } = this.blingService.tryError(error);

      if (event) {
        order.addEvent({
          ...event,
          name: 'Error creating order in Bling',
          code: 'BLING_ORDER_CREATE_ERROR',
          metadata: {
            ...event.metadata,
            blingId: config.blingId,
          },
        });
      }

      this.logger.error(
        `Error creating Bling order for order ${order.get('displayId')}: ${message}`,
      );

      if (axios.isAxiosError(error)) {
        const status = error.status || 500;
        this.logger.error(
          `Bling order creation error - Status ${status}: ${JSON.stringify(error.response?.data || {})}`,
        );
      }

      throw error;
    }
  }
}
