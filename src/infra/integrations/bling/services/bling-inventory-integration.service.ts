import { Either, left, right } from '@/core/either';
import { Order, Company } from '@/domain/enterprise/entities';
import { Injectable, Logger } from '@nestjs/common';
import axios, { AxiosInstance } from 'axios';

import { BlingService } from '../auth/bling.service';
import {
  LancamentoEstoque,
  BlingEstoqueResponse,
  BlingInventoryMode,
  Routes,
} from '../dtos';
import {
  BlingIntegrationError,
  BlingConfigurationError,
  BlingAuthenticationError,
} from '../errors';
import { BlingInventoryAuthIntegration } from './bling-inventory-auth-integration.service';
import { BlingOrdersAuthIntegration } from './bling-orders-auth-integration.service';

export interface InventoryResult {
  success: boolean;
  lancamentos: Array<{
    produtoId: number;
    quantidade: number;
    status: 'success' | 'error';
    message?: string;
  }>;
}

type InventoryEither<T> = Either<
  BlingIntegrationError | BlingConfigurationError | BlingAuthenticationError,
  T
>;

@Injectable()
export class BlingInventoryIntegration {
  private readonly logger = new Logger(BlingInventoryIntegration.name);
  private readonly api: AxiosInstance;

  constructor(
    private blingService: BlingService,
    private blingOrdersAuth: BlingOrdersAuthIntegration,
    private blingInventoryAuth: BlingInventoryAuthIntegration,
  ) {
    this.api = this.blingService.api;
  }

  async processOrderInventory(
    order: Order,
    company: Company,
    inventoryMode: BlingInventoryMode = 'shared',
  ): Promise<InventoryEither<InventoryResult>> {
    try {
      // Determinar qual token usar baseado na configuração
      const config = await this.getBlingConfiguration(company);

      if (!config) {
        return left(new BlingConfigurationError());
      }

      let token: { token: string; expiresAt: Date; diff: boolean };

      if (config.useInventoryAccount && config.inventoryAccount) {
        // Usar conta de estoque separada
        token = await this.blingService.getInventoryToken(
          company.id.toString(),
        );
        this.logger.log('Using separate inventory account for stock movement');
      } else {
        // Usar conta de pedidos
        token = await this.blingService.getOrdersToken(company.id.toString());
        this.logger.log('Using orders account for stock movement');
      }

      if (!token.token) {
        return left(new BlingAuthenticationError('inventory'));
      }

      const lancamentos = this.mapOrderToInventoryMovements(
        order,
        inventoryMode,
      );

      this.logger.log(
        `Processing inventory movements for order: ${order.id.toString()}, mode: ${inventoryMode}`,
      );

      const results = await Promise.allSettled(
        lancamentos.map((lancamento) =>
          this.createInventoryMovement(lancamento, token.token),
        ),
      );

      const inventoryResult: InventoryResult = {
        success: true,
        lancamentos: results.map((result, index) => {
          if (result.status === 'fulfilled' && result.value.isRight()) {
            return {
              produtoId: lancamentos[index].produto.id!,
              quantidade: lancamentos[index].operacao.quantidade,
              status: 'success' as const,
              message: 'Inventory movement created successfully',
            };
          } else {
            const error =
              result.status === 'rejected' ? result.reason : result.value.value;

            return {
              produtoId: lancamentos[index].produto.id!,
              quantidade: lancamentos[index].operacao.quantidade,
              status: 'error' as const,
              message: error.message || 'Failed to create inventory movement',
            };
          }
        }),
      };

      // Verificar se algum movimento falhou
      const hasErrors = inventoryResult.lancamentos.some(
        (l) => l.status === 'error',
      );
      if (hasErrors) {
        inventoryResult.success = false;
        this.logger.warn(
          `Some inventory movements failed for order: ${order.id.toString()}`,
        );
      }

      return right(inventoryResult);
    } catch (error) {
      this.logger.error(`Error processing inventory for order: ${error}`);

      return left(
        new BlingIntegrationError('Failed to process inventory movements'),
      );
    }
  }

  async createManualInventoryMovement(
    company: Company,
    movimento: LancamentoEstoque,
  ): Promise<InventoryEither<BlingEstoqueResponse>> {
    try {
      const config = await this.getBlingConfiguration(company);

      if (!config) {
        return left(new BlingConfigurationError());
      }

      // Para movimentos manuais, sempre usar conta de estoque se disponível
      let token: { token: string; expiresAt: Date; diff: boolean };

      if (config.useInventoryAccount && config.inventoryAccount) {
        token = await this.blingService.getInventoryToken(
          company.id.toString(),
        );
      } else {
        token = await this.blingService.getOrdersToken(company.id.toString());
      }

      if (!token.token) {
        return left(new BlingAuthenticationError());
      }

      return this.createInventoryMovement(movimento, token.token);
    } catch (error) {
      this.logger.error(`Error creating manual inventory movement: ${error}`);

      return left(
        new BlingIntegrationError('Failed to create manual inventory movement'),
      );
    }
  }

  private async createInventoryMovement(
    movimento: LancamentoEstoque,
    token: string,
  ): Promise<InventoryEither<BlingEstoqueResponse>> {
    try {
      this.logger.log(
        `Creating inventory movement for product: ${movimento.produto.codigo || movimento.produto.id}`,
      );

      const response = await this.api.post(Routes.STOCK_MOVEMENT, movimento, {
        headers: {
          Authorization: `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
      });

      const result: BlingEstoqueResponse = {
        id: response.data.id,
        status: 'success',
        message: 'Inventory movement created successfully',
      };

      this.logger.log(`Inventory movement created with ID: ${result.id}`);

      return right(result);
    } catch (error) {
      this.logger.error(`Error creating inventory movement: ${error}`);

      if (axios.isAxiosError(error)) {
        return left(
          new BlingIntegrationError(
            `${error.response?.data?.message || error.message}`,
            error.response?.status || 500,
          ),
        );
      }

      return left(
        new BlingIntegrationError('Failed to create inventory movement'),
      );
    }
  }

  private mapOrderToInventoryMovements(
    order: Order,
    inventoryMode: BlingInventoryMode,
  ): LancamentoEstoque[] {
    const lines = order.get('lines')?.getItems() || [];
    const depositoId =
      inventoryMode === 'shared' ? 1 : this.getDepositorId(order);

    return lines.map((line) => ({
      produto: {
        id: undefined, // TODO: mapear ID do produto Bling
        codigo: undefined, // TODO: mapear código do produto
        nome: 'Produto',
      },
      deposito: {
        id: depositoId,
        nome:
          inventoryMode === 'shared'
            ? 'Estoque Compartilhado'
            : `Loja ${order.get('companyId')}`,
      },
      operacao: {
        tipo: 'S', // Saída (venda)
        quantidade: line.get('quantity'),
        preco: line.get('unitPrice').float,
        observacoes: `Venda - Pedido: ${order.get('displayId') || order.id.toString()}`,
      },
      numeroDocumento: order.get('displayId') || order.id.toString(),
      dataMovimentacao: new Date().toISOString().split('T')[0],
    }));
  }

  private getDepositorId(order: Order): number {
    // TODO: Implementar lógica para determinar o depósito baseado na empresa/loja
    // Por enquanto, usar ID da empresa como depósito
    const companyId = order.get('companyId')?.toValue();
    return typeof companyId === 'number' ? companyId : 1;
  }

  private async getBlingConfiguration(company: Company): Promise<any> {
    const ordersConfig = await this.blingOrdersAuth.getProviderConfigurations({
      provider: 'bling-orders',
      company,
    });
    const inventoryConfig =
      await this.blingInventoryAuth.getProviderConfigurations({
        provider: 'bling-inventory',
        company,
      });

    if (!ordersConfig.isConnected) {
      return null;
    }

    return {
      ordersAccount: {
        clientId: ordersConfig.configuration.clientId,
        clientSecret: ordersConfig.configuration.clientSecret,
      },
      inventoryAccount: inventoryConfig.isConnected
        ? {
            clientId: inventoryConfig.configuration.clientId,
            clientSecret: inventoryConfig.configuration.clientSecret,
          }
        : undefined,
      inventoryMode: 'shared', // default
      useInventoryAccount: inventoryConfig.isConnected,
    };
  }
}
