import { AppError } from '@/core/errors/app-error';
import { IntegrationRepository } from '@/domain/application/repositories';
import { EnvService } from '@/infra/env/env.service';
import { setupDebugInterceptors } from '@/utils/setup-debug-interceptors-axios';
import { Injectable, Logger } from '@nestjs/common';
import axios, { AxiosInstance, InternalAxiosRequestConfig } from 'axios';

import { RouteKeys, Routes, RouteValues } from '../dtos';
import { IFoodCredentials } from '../services/ifood-auth-integrations.service';
import { IFoodAuthService } from './auth.service';

interface GetApiParams {
  integrationId?: string;
  merchantId?: string;
  companyId?: string;
}

@Injectable()
export class IFoodService {
  private static TOKENS: Map<string, string> = new Map();
  private static EXPIRES_AT: Map<string, Date> = new Map();
  private static API = axios.create({});

  private readonly logger = new Logger(IFoodService.name);

  constructor(
    private envService: EnvService,
    private auth: IFoodAuthService,
    private integrationRepository: IntegrationRepository,
  ) {
    const url = this.envService.get('IFOOD_URL');

    IFoodService.API.defaults.baseURL = url;
    IFoodService.API.defaults.headers['common']['Content-Type'] =
      'application/json';
  }

  private async getStoreType(companyId?: string): Promise<'food' | 'grocery'> {
    if (!companyId) return 'food';

    const integrations =
      await this.integrationRepository.findByCompanyAndProvider(
        companyId,
        'ifood',
      );

    if (!integrations?.length) return 'food';

    const credentials = integrations[0].credentials<IFoodCredentials>();
    return credentials.storeType || 'food';
  }

  private getTokenKey(storeType: 'food' | 'grocery'): string {
    return `ifood-${storeType}`;
  }

  private async setupRequestInterceptor(
    storeType: 'food' | 'grocery',
    config: InternalAxiosRequestConfig,
  ) {
    const tokenKey = this.getTokenKey(storeType);
    const currentToken = IFoodService.TOKENS.get(tokenKey);
    const currentExpiresAt = IFoodService.EXPIRES_AT.get(tokenKey);

    const { token, expiresAt, diff } = await this.auth.execute(
      currentToken,
      currentExpiresAt,
      false,
      storeType,
    );

    IFoodService.TOKENS.set(tokenKey, token);
    IFoodService.EXPIRES_AT.set(tokenKey, expiresAt);

    if (diff) {
      this.logger.log(`Update ${storeType} token to expires at: ${expiresAt}`);
    }

    config.headers.Authorization = `Bearer ${token}`;

    return config;
  }

  public api(storeType: 'food' | 'grocery' = 'food') {
    const api = axios.create({
      baseURL: this.envService.get('IFOOD_URL'),
      headers: {
        'Content-Type': 'application/json',
      },
    });

    setupDebugInterceptors(
      api,
      this.envService.get('NODE_ENV'),
      'IFOOD',
      this.logger,
    );

    api.interceptors.request.use(async (config) => {
      return this.setupRequestInterceptor(storeType, config);
    });

    return api;
  }

  public async getApi(params: GetApiParams): Promise<AxiosInstance> {
    const { integrationId, merchantId, companyId } = params;

    if (integrationId) {
      return this.getApiForIntegration(integrationId);
    }

    if (merchantId) {
      return this.getApiByMerchantId(merchantId);
    }

    return this.getApiForCompany(companyId);
  }

  private async getApiForCompany(companyId?: string) {
    const storeType = await this.getStoreType(companyId);

    return this.api(storeType);
  }

  private async getApiForIntegration(
    integrationId: string,
  ): Promise<AxiosInstance> {
    const integration =
      await this.integrationRepository.findById(integrationId);

    if (!integration) {
      throw new Error(`Integration ${integrationId} not found`);
    }

    if (!integration.isActive()) {
      throw new Error(`Integration ${integrationId} is not active`);
    }

    const credentials = integration.credentials<IFoodCredentials>();
    return this.api(credentials.storeType || 'food');
  }

  private async getApiByMerchantId(merchantId: string): Promise<AxiosInstance> {
    const integration = await this.integrationRepository.findByExternalId(
      merchantId,
      'ifood',
    );

    if (!integration) {
      throw new Error(`Integration with merchantId ${merchantId} not found`);
    }

    const credentials = integration.credentials<IFoodCredentials>();
    return this.api(credentials.storeType || 'food');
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

  public async forceToken(
    storeType: 'food' | 'grocery' = 'food',
  ): Promise<boolean> {
    const token = await this.auth.execute(
      undefined,
      undefined,
      true,
      storeType,
    );

    return Boolean(token.token);
  }

  public tryError(uri: string, error: any): AppError | null {
    if (axios.isAxiosError(error)) {
      this.logger.error(`Error fetching ${uri}: ${error.message}`);
      this.logger.error(
        `Error fetching ${uri}: ${JSON.stringify(error.response?.data || {})}`,
      );
      this.logger.error(`Error fetching ${uri}: ${error.response?.status}`);
    } else {
      this.logger.error(`Error fetching ${uri}`);

      this.logger.error(error);
    }

    return null;
  }
}
