import {
  InventoryIntegration,
  InventoryMovementResult,
} from '@/domain/application/integrations';
import {
  MetadataRepository,
  CompaniesRepository,
} from '@/domain/application/repositories';
import { Company, Order } from '@/domain/enterprise/entities';
import { Injectable, Logger } from '@nestjs/common';
import axios, { AxiosInstance } from 'axios';

import { BlingService } from '../auth/bling.service';
import {
  EstoqueOperacao,
  BlingEstoqueResponse,
  Routes,
  METADATA_KEY_INVENTORY,
  METADATA_PROVIDER,
} from '../dtos';
import { BlingIntegrationError } from '../errors';
import { InventoryToBlingMapper } from '../mappers/inventory-to-bling.mapper';

@Injectable()
export class BlingInventoryIntegration implements InventoryIntegration {
  private readonly logger = new Logger(BlingInventoryIntegration.name);
  private readonly api: AxiosInstance;

  constructor(
    private blingService: BlingService,
    private metadataRepository: MetadataRepository,
    private companiesRepository: CompaniesRepository,
    private inventoryMapper: InventoryToBlingMapper,
  ) {
    this.api = this.blingService.api;
  }

  async processOrder(order: Order): Promise<InventoryMovementResult> {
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

      if (deposit.id === -1) {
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
        return {
          success: false,
          order,
          message: 'Authentication token not available',
        };
      }

      const lines = (order.get('lines')?.getItems() || []).filter((line) => {
        const { blingDepositId } = line.get('metadata') || {};

        return !blingDepositId;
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

        if (metadata.blingId) {
          continue;
        }

        const sku = line.get('sku');
        const blingProduct = sku
          ? productsResponse.find((p) => p.sku === sku || p.name === sku)
          : undefined;

        if (blingProduct) {
          metadata.blingId = blingProduct.id;
          this.logger.debug(
            `Order ${order.get('displayId')}: Mapped SKU ${sku} to Bling ID ${blingProduct.id}`,
          );
        } else {
          metadata.blingError = 'No Bling product found for SKU';
          this.logger.warn(
            `Order ${order.get('displayId')}: No Bling product found for SKU ${sku}`,
          );
        }

        line.update({ metadata });
      }

      const displayId = order.get('displayId');
      this.logger.log(
        `Order ${displayId}: Processing inventory movements, deposit: ${depositId}`,
      );

      let hasError = false;

      for await (const line of lines) {
        try {
          const lancamento =
            this.inventoryMapper.mapOrderLineToInventoryMovement(
              order,
              line,
              depositId,
            );

          const metadata = line.get('metadata') || {};

          if (lancamento.produto.id === -1) continue;

          try {
            const response = await this.createInventoryMovement(
              order,
              lancamento,
              token.token,
            );
            metadata['blingDepositId'] = response.id;
            metadata['blingError'] = '';
          } catch (error) {
            hasError = true;
            metadata['blingError'] =
              error instanceof Error ? error.message : 'Unknown error';
          }
        } catch (err) {
          hasError = true;
          this.logger.error(
            `Order ${displayId}: Error processing inventory for SKU ${line.get('sku')}: ${err}`,
          );
        }
      }

      return {
        success: !hasError,
        order,
      };
    } catch (error) {
      this.logger.error(
        `Order ${order.get('displayId')}: Error processing inventory: ${error}`,
      );

      return {
        success: false,
        order,
        message: `Failed to process inventory movements: ${error instanceof Error ? error.message : 'Unknown error'}`,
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

      this.logger.log(
        `Order ${displayId}: Inventory movement created with ID: ${result.id}`,
      );

      return result;
    } catch (error) {
      this.logger.error(
        `Order ${displayId}: Error creating inventory movement: ${error}`,
      );

      if (axios.isAxiosError(error)) {
        throw new BlingIntegrationError(
          `${error.response?.data?.message || error.message}`,
          error.response?.status || 500,
        );
      }

      throw new BlingIntegrationError('Failed to create inventory movement');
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
