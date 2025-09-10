import {
  OrderCompletionIntegration,
  OrderCompletionResult,
  OrderCompletionFeature,
} from '@/domain/application/integrations';
import {
  MetadataRepository,
  CompaniesRepository,
} from '@/domain/application/repositories';
import { Company, Order } from '@/domain/enterprise/entities';
import { Injectable, Logger } from '@nestjs/common';
import axios, { AxiosInstance } from 'axios';

import { BlingService } from '../../auth/bling.service';
import {
  EstoqueOperacao,
  BlingEstoqueResponse,
  METADATA_KEY_INVENTORY,
  METADATA_PROVIDER,
} from '../../dtos';
import { BlingIntegrationError } from '../../errors';
import { InventoryToBlingMapper } from '../../mappers/inventory-to-bling.mapper';

@Injectable()
export class BlingInventoryIntegration implements OrderCompletionIntegration {
  private readonly logger = new Logger(BlingInventoryIntegration.name);
  private readonly api: AxiosInstance;
  readonly features = [OrderCompletionFeature.INVENTORY];
  readonly code = 'bling:inventory';

  constructor(
    private blingService: BlingService,
    private metadataRepository: MetadataRepository,
    private companiesRepository: CompaniesRepository,
    private inventoryMapper: InventoryToBlingMapper,
  ) {
    this.api = this.blingService.api;
  }

  async process(
    order: Order,
    _feature: OrderCompletionFeature,
  ): Promise<OrderCompletionResult> {
    try {
      const companyId = order.get('companyId');
      const company = await this.companiesRepository.findById(
        companyId.toString(),
      );

      if (!company) {
        return {
          success: false,
          order,
          message: 'Company not found',
        };
      }

      const deposit = await this.getDepositId(company);

      const { blingId } = await this.getConfigBlingId(company.id.toString());
      const metadataKey = blingId ? `bling:${blingId}` : this.code;

      if (deposit.id === -1) {
        order.addEvent({
          code: 'BLING_INVENTORY_CONFIG_ERROR',
          name: 'Bling Configuration Error',
          description: 'Deposit configuration not found',
          processed: true,
          metadata: {
            depositId: deposit.id,
            depositName: deposit.name,
            timestamp: new Date().toISOString(),
          },
        });
        return {
          success: false,
          order,
          message: 'Deposit configuration not found',
        };
      }

      const depositId = deposit.id;

      const token = await this.blingService.getInventoryToken(
        company.id.toString(),
      );

      if (!token.token) {
        order.addEvent({
          code: 'BLING_INVENTORY_AUTH_ERROR',
          name: 'Bling Authentication Error',
          description:
            'Failed to authenticate with Bling for inventory operations',
          processed: true,
          metadata: {
            timestamp: new Date().toISOString(),
          },
        });
        return {
          success: false,
          order,
          message: 'Authentication token not available',
        };
      }

      const lines = (order.get('lines')?.getItems() || []).filter((line) => {
        const metadata = line.get('metadata') || {};

        const result = metadata[metadataKey] || {};

        return !result?.depositId;
      });

      if (!lines.length) return { success: true, order };

      const skus = lines
        .map((line) => line.get('sku'))
        .filter((sku): sku is string => !!sku);

      const productsResponse = await this.blingService.getProducts(
        company.id.toString(),
        'inventory',
        { sku: skus },
      );

      for (const line of lines) {
        const metadata = line.get('metadata') || {};

        const result = metadata[metadataKey] || {};

        if (result?.productId) {
          continue;
        }

        const sku = line.get('sku');
        const blingProduct = sku
          ? productsResponse.find((p) => p.sku === sku || p.name === sku)
          : undefined;

        if (blingProduct) {
          result.productId = blingProduct.id;
          this.logger.debug(
            `Order ${order.get('displayId')}: Mapped SKU ${sku} to Bling ID ${blingProduct.id}`,
          );
        } else {
          result.error = 'No Bling product found for SKU';
          this.logger.warn(
            `Order ${order.get('displayId')}: No Bling product found for SKU ${sku}`,
          );
        }

        metadata[metadataKey] = result || {};

        line.update({ metadata });
      }

      const displayId = order.get('displayId');
      this.logger.log(
        `Order ${displayId}: Processing inventory movements, deposit: ${depositId}`,
      );

      let hasError = false;

      for await (const line of lines) {
        const metadata = line.get('metadata') || {};
        const result = metadata[metadataKey] || {};

        try {
          const lancamento =
            this.inventoryMapper.mapOrderLineToInventoryMovement(
              order,
              line,
              depositId,
              result?.productId,
            );

          if (lancamento.produto.id === -1) continue;

          try {
            const response = await this.createInventoryMovement(
              order,
              lancamento,
              token.token,
            );

            result.depositId = response.id;
            result.error = '';
          } catch (error) {
            hasError = true;
            result.error =
              error instanceof Error ? error.message : 'Unknown error';
          }
        } catch (err) {
          hasError = true;
          this.logger.error(
            `Order ${displayId}: Error processing inventory for SKU ${line.get('sku')}: ${err}`,
          );
        }

        metadata[metadataKey] = result || {};

        line.update({ metadata });
      }

      return {
        success: !hasError,
        order,
      };
    } catch (error) {
      this.logger.error(
        `Order ${order.get('displayId')}: Error processing inventory: ${error}`,
      );

      const eventMetadata: Record<string, any> = {
        timestamp: new Date().toISOString(),
        error: error instanceof Error ? error.message : 'Unknown error',
      };

      order.addEvent({
        code: 'BLING_INVENTORY_PROCESS_ERROR',
        name: 'Error processing inventory in Bling',
        description: `Failed to process inventory movements: ${eventMetadata.error}`,
        processed: true,
        metadata: eventMetadata,
      });

      return {
        success: false,
        order,
        message: `Failed to process inventory movements: ${eventMetadata.error}`,
      };
    }
  }

  async cancel(
    order: Order,
    feature: OrderCompletionFeature,
    reason: string,
  ): Promise<OrderCompletionResult> {
    if (!this.features.includes(feature)) {
      return {
        success: false,
        order,
        message: `Feature ${feature} não suportada por esta integração`,
      };
    }

    const displayId = order.get('displayId');

    try {
      this.logger.log(
        `Order ${displayId}: Cancelling inventory with reason: ${reason}`,
      );

      const lines = order.get('lines')?.getItems() || [];

      for (const line of lines) {
        const metadata = line.get('metadata') || {};
        if (metadata.blingDepositId) {
          metadata.blingDepositId = null;
          metadata.blingCancelledAt = new Date().toISOString();
          metadata.blingCancellationReason = reason;
          line.update({ metadata });
        }
      }

      return {
        success: true,
        order,
        message: 'Movimentação de estoque cancelada',
      };
    } catch (error) {
      this.logger.error(
        `Order ${displayId}: Error cancelling inventory: ${error}`,
      );

      return {
        success: false,
        order,
        message: 'Erro ao cancelar movimentação de estoque',
      };
    }
  }

  private async createInventoryMovement(
    order: Order,
    movimento: EstoqueOperacao,
    token: string,
  ): Promise<BlingEstoqueResponse> {
    const displayId = order.get('displayId');

    try {
      this.logger.log(
        `Order ${displayId}: Creating inventory movement for product ${movimento.produto.codigo || movimento.produto.id}`,
      );

      const uri = this.blingService.getPath('STOCK_MOVEMENT', {});

      const response = await this.api.post(uri, movimento, {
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

      this.logger.log(
        `Order ${displayId}: Inventory movement created with ID: ${result.id}`,
      );

      // Add success event
      order.addEvent({
        code: 'BLING_INVENTORY_MOVEMENT_SUCCESS',
        name: 'Inventory movement created in Bling',
        description: `Inventory movement created successfully with ID: ${result.id}`,
        processed: true,
        metadata: {
          payload: movimento,
          url: uri,
          movementId: result.id,
          productId: movimento.produto.id,
          timestamp: new Date().toISOString(),
        },
      });

      return result;
    } catch (error) {
      this.logger.error(
        `Order ${displayId}: Error creating inventory movement: ${error}`,
      );

      const metadata: Record<string, any> = {
        payload: movimento,
        url: this.blingService.getPath('STOCK_MOVEMENT', {}),
        productId: movimento.produto.id,
        timestamp: new Date().toISOString(),
      };

      if (axios.isAxiosError(error)) {
        const status = error.status || error.response?.status || 500;
        metadata.data = error.response?.data;
        metadata.status = status;
        metadata.error = error.response?.data?.message || error.message;

        // Add error event
        order.addEvent({
          code: 'BLING_INVENTORY_MOVEMENT_ERROR',
          name: 'Error creating inventory movement in Bling',
          description: `Failed to create inventory movement: ${metadata.error}`,
          processed: true,
          metadata,
        });

        throw new BlingIntegrationError(
          `${error.response?.data?.message || error.message}`,
          status,
        );
      } else {
        metadata.error =
          error instanceof Error ? error.message : 'Unknown error';

        // Add error event
        order.addEvent({
          code: 'BLING_INVENTORY_MOVEMENT_ERROR',
          name: 'Error creating inventory movement in Bling',
          description: `Failed to create inventory movement: ${metadata.error}`,
          processed: true,
          metadata,
        });
      }

      throw new BlingIntegrationError('Failed to create inventory movement');
    }
  }

  private async getConfigBlingId(companyId: string) {
    try {
      const metadatas = await this.metadataRepository.find(
        METADATA_KEY_INVENTORY,
        METADATA_PROVIDER,
        { company: companyId },
      );

      if (!metadatas.length) return { blingId: null };

      const metadata = metadatas[0];
      const meta = metadata.get('meta') || {};

      return {
        blingId: meta?.clientId || meta?.blingId || null,
      };
    } catch (error) {
      this.logger.error(`Error getting config: ${error}`);
      return { blingId: null };
    }
  }

  private async getDepositId(
    company: Company,
  ): Promise<{ id: number; name: string }> {
    try {
      const metadatas = await this.metadataRepository.find(
        METADATA_KEY_INVENTORY,
        METADATA_PROVIDER,
        { company: company.id.toString() },
      );

      if (metadatas.length > 0) {
        const metadata = metadatas[0];

        const meta = metadata.get('meta');

        // Se já tem depositId configurado, usar ele
        if (meta.depositId && meta.depositName) {
          this.logger.log(
            `Using configured deposit: ${meta.depositName} (ID: ${meta.depositId})`,
          );
          return { id: meta.depositId, name: meta.depositName };
        }

        const deposits = await this.blingService.getDeposits(
          company.id.toString(),
          'inventory',
        );

        if (deposits.length === 1) {
          const deposit = deposits[0];
          const depositId = deposit.id;
          const depositName = deposit.name;

          metadata.update({
            meta: {
              ...meta,
              depositId,
              depositName,
            },
          });

          await this.metadataRepository.save(metadata);

          this.logger.log(
            `Auto-configured deposit: ${depositName} (ID: ${depositId})`,
          );

          return { id: depositId, name: depositName };
        }
      }

      this.logger.warn('No deposits found or metadata not configured');
      return { id: -1, name: 'Not found' };
    } catch (error) {
      this.logger.error(`Error getting deposit ID: ${error}`);
      return { id: -1, name: 'Not found' };
    }
  }
}
