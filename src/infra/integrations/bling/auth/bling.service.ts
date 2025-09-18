import { IntegrationResponse } from '@/domain/application/integrations';
import { EnvService } from '@/infra/env/env.service';
import { Injectable, Logger } from '@nestjs/common';
import axios from 'axios';

import { BlingAccountType, RouteKeys, Routes, RouteValues } from '../dtos';
import { BlingAuthService } from './auth.service';
import { AppError } from '@/core/errors/app-error';

@Injectable()
export class BlingService {
  private static API = axios.create({});

  private readonly logger = new Logger(BlingService.name);

  constructor(
    private envService: EnvService,
    private auth: BlingAuthService,
  ) {
    const url = this.envService.get('BLING_URL');

    BlingService.API.defaults.baseURL = url;
  }

  public get api() {
    return BlingService.API;
  }

  private mountUri<T extends RouteKeys>(
    uri: T,
    values: RouteValues[T],
  ): string {
    let parsed = Routes[uri];

    Object.keys(values).forEach((key) => {
      parsed = parsed.replace(`\$${key}`, String(values[key]));
    });

    this.logger.log(`Generate ${parsed}`);
    return parsed;
  }

  getPath<T extends keyof RouteValues>(
    route: T,
    values: RouteValues[T],
  ): string {
    return this.mountUri(route, values);
  }

  getToken(companyId: string, accountType: BlingAccountType) {
    return this.auth.execute(companyId, accountType);
  }

  getOrdersToken(companyId: string) {
    return this.auth.getOrdersToken(companyId);
  }

  getInvoiceToken(companyId: string) {
    return this.auth.getInvoiceToken(companyId);
  }

  getInventoryToken(companyId: string) {
    return this.auth.getInventoryToken(companyId);
  }

  tryError(error: unknown) {
    let message: string;
    const eventMetadata: Record<string, any> = {
      timestamp: new Date().toISOString(),
    };

    if (error instanceof AppError) {
      message = error.message;
      eventMetadata.error = error.toJSON();
    } else {
      if (axios.isAxiosError(error)) {
        const status = error.status || error.response?.status || 500;

        eventMetadata.data = error.response?.data;
        eventMetadata.status = status;
        eventMetadata.url = error.config?.url;
        eventMetadata.payload = error.config?.data
          ? JSON.parse(error.config.data)
          : {};

        message = `${status}: ${error.response?.data?.message || error.message}`;
      } else {
        message = 'Failed to create order in Bling';
        eventMetadata.error = String(error);
      }
    }

    return {
      message,
      event: {
        description: message,
        processed: true,
        metadata: eventMetadata,
      },
    };
  }

  async action(
    companyId: string,
    accountType: BlingAccountType,
    action: string,
    params?: Record<string, any>,
  ): Promise<IntegrationResponse> {
    try {
      const token = await this.getToken(companyId, accountType);

      if (!token.token) {
        return {
          success: false,
          error: 'Not authenticated with Bling',
        };
      }

      switch (action) {
        case 'list-sellers':
          const vendors = await this.getVendors(companyId, accountType, params);
          return {
            success: true,
            data: vendors,
          };

        case 'list-payments':
          const payments = await this.getPayments(
            companyId,
            accountType,
            params,
          );
          return {
            success: true,
            data: payments,
          };

        case 'list-deposits':
          const deposits = await this.getDeposits(
            companyId,
            accountType,
            params,
          );
          return {
            success: true,
            data: deposits,
          };

        case 'list-products':
          const products = await this.getProducts(
            companyId,
            accountType,
            params,
          );
          return {
            success: true,
            data: products,
          };

        default:
          return {
            success: false,
            error: `Unsupported action: ${action}`,
          };
      }
    } catch (error) {
      this.logger.error(
        `Error processing request for action ${action}:`,
        error,
      );
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Unknown error',
      };
    }
  }

  async getVendors(
    companyId: string,
    accountType: BlingAccountType,
    params?: Record<string, any>,
  ): Promise<Array<{ id: number; name: string }>> {
    const token = await this.getToken(companyId, accountType);
    if (!token.token) throw new Error('No valid token for Bling');

    const processedParams = {
      ...params,
      page: params?.page && params.page < 1 ? 1 : params?.page,
    };

    const response = await this.api.get(Routes.VENDORS, {
      headers: { Authorization: `Bearer ${token.token}` },
      params: processedParams,
    });

    return (
      response.data.data?.map((item: any) => ({
        id: item.id,
        name: item.contato.nome,
      })) || []
    );
  }

  async getPayments(
    companyId: string,
    accountType: BlingAccountType,
    params?: Record<string, any>,
  ): Promise<Array<{ id: number; name: string }>> {
    const token = await this.getToken(companyId, accountType);
    if (!token.token) throw new Error('No valid token for Bling');

    const processedParams = {
      ...params,
      page: params?.page && params.page < 1 ? 1 : params?.page,
    };

    const response = await this.api.get(Routes.PAYMENT_FORMS, {
      headers: { Authorization: `Bearer ${token.token}` },
      params: processedParams,
    });

    return (
      response.data.data?.map((item: any) => ({
        id: item.id,
        name: item.nome || item.descricao,
      })) || []
    );
  }

  async getDeposits(
    companyId: string,
    accountType: BlingAccountType,
    params?: Record<string, any>,
  ): Promise<Array<{ id: number; name: string }>> {
    const token = await this.getToken(companyId, accountType);
    if (!token.token) throw new Error('No valid token for Bling');

    const processedParams = {
      ...params,
      page: params?.page && params.page < 1 ? 1 : params?.page,
    };

    const response = await this.api.get(Routes.DEPOSITS, {
      headers: { Authorization: `Bearer ${token.token}` },
      params: processedParams,
    });

    return (
      response.data.data?.map((item: any) => ({
        id: item.id,
        name: item.nome || item.descricao,
      })) || []
    );
  }

  async getProducts(
    companyId: string,
    accountType: BlingAccountType,
    params?: Record<string, any>,
  ): Promise<Array<{ id: number; name: string; sku: string }>> {
    const token = await this.getToken(companyId, accountType);
    if (!token.token) throw new Error('No valid token for Bling');

    const processedParams: any = {
      ...params,
      page: params?.page && params.page < 1 ? 1 : params?.page,
    };

    // Converter array de SKUs para string separada por vírgula
    if (params?.sku && Array.isArray(params.sku)) {
      processedParams.codigos = params.sku.join(',');
      delete processedParams.sku;
    }

    const response = await this.api.get(Routes.PRODUCTS, {
      headers: { Authorization: `Bearer ${token.token}` },
      params: processedParams,
    });

    return (
      response.data.data?.map((item: any) => ({
        id: item.id,
        name: item.nome,
        sku: item.codigo,
      })) || []
    );
  }

  async getStock(
    companyId: string,
    accountType: BlingAccountType,
    params?: Record<string, any>,
  ): Promise<any> {
    const token = await this.getToken(companyId, accountType);
    if (!token.token) throw new Error('No valid token for Bling');

    const { productId, depositId } = params || {};
    if (!productId) throw new Error('Product ID is required');

    const endpoint = depositId
      ? this.getPath('STOCK_BALANCE_BY_PRODUCT_AND_DEPOSIT', {
          productId,
          depositId,
        })
      : this.getPath('STOCK_BALANCE_BY_PRODUCT', { productId });

    const response = await this.api.get(endpoint, {
      headers: { Authorization: `Bearer ${token.token}` },
    });

    return response.data.data || {};
  }

  async getStockBalance(
    companyId: string,
    accountType: BlingAccountType,
    params?: Record<string, any>,
  ): Promise<any> {
    const token = await this.getToken(companyId, accountType);
    if (!token.token) throw new Error('No valid token for Bling');

    const response = await this.api.get(Routes.STOCK_BALANCE, {
      headers: { Authorization: `Bearer ${token.token}` },
      params,
    });

    return response.data.data || [];
  }
}
