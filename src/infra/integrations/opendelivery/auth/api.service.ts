import { AppError } from '@/core/errors/app-error';
import { IntegrationRepository } from '@/domain/application/repositories';
import { Injectable, Logger } from '@nestjs/common';
import axios, { AxiosInstance, InternalAxiosRequestConfig } from 'axios';
import * as crypto from 'crypto';

import { OpenDeliveryConfigService, getProviderConfig } from '../configs';
import { RouteKeys, Routes, RouteValues } from '../dtos';
import {
  OpenDeliveryAuthService,
  OpenDeliveryAuthCredentials,
} from './auth.service';

interface GetApiParams {
  integrationId?: string;
  merchantId?: string;
  companyId?: string;
  code?: string;
}

export interface OpenDeliveryCredentials {
  merchantId: string;
  code?: string;
  useProviderDelivery?: boolean;
  clientId?: string;
  clientSecret?: string;
  baseUrl?: string;
}

/**
 * Internal credentials with resolved provider info
 */
interface ResolvedCredentials extends OpenDeliveryAuthCredentials {
  code: string;
}

@Injectable()
export class OpenDeliveryService {
  // Unified cache
  private static TOKENS: Map<string, string> = new Map();
  private static EXPIRES_AT: Map<string, Date> = new Map();
  private static SECRETS: Map<string, string> = new Map();
  private static BASE_URLS: Map<string, string> = new Map();

  private readonly logger = new Logger(OpenDeliveryService.name);

  constructor(
    private configService: OpenDeliveryConfigService,
    private authService: OpenDeliveryAuthService,
    private integrationRepository: IntegrationRepository,
  ) {}

  /**
   * Get cache key for a provider
   * - keeta: 'keeta' (global token)
   * - opendelivery: 'od-{companyId}' (per-company token)
   */
  private getCacheKey(code: string, companyId?: string): string {
    if (code === 'keeta') return 'keeta';
    return `od-${companyId}`;
  }

  /**
   * Get credentials from integration
   */
  private async getCredentialsFromIntegration(
    integrationId?: string,
    merchantId?: string,
    code?: string,
  ): Promise<ResolvedCredentials | undefined> {
    let integration: Awaited<
      ReturnType<typeof this.integrationRepository.findById>
    > = null;

    if (integrationId) {
      integration = await this.integrationRepository.findById(integrationId);
    } else if (merchantId) {
      integration = await this.integrationRepository.findByExternalId(
        merchantId,
        'opendelivery',
      );
    }

    if (!integration) {
      return undefined;
    }

    const credentials = integration.credentials<OpenDeliveryCredentials>();
    const providerCode = credentials.code || code || 'opendelivery';
    const companyId = integration.get('companyId')?.toString();

    if (!companyId) {
      this.logger.error('Integration has no companyId');
      return undefined;
    }

    if (providerCode === 'opendelivery') {
      if (
        !credentials.clientId ||
        !credentials.clientSecret ||
        !credentials.baseUrl
      ) {
        this.logger.error(
          'Provider opendelivery requires all credentials from integration',
        );
        return undefined;
      }
      return {
        clientId: credentials.clientId,
        clientSecret: credentials.clientSecret,
        baseUrl: credentials.baseUrl,
        companyId,
        code: providerCode,
      };
    }

    const globalCredentials =
      await this.configService.getCredentials(providerCode);

    if (!globalCredentials) {
      this.logger.error(`No credentials for provider: ${providerCode}`);
      return undefined;
    }

    return {
      clientId: globalCredentials.clientId,
      clientSecret: globalCredentials.clientSecret,
      baseUrl: globalCredentials.baseUrl,
      companyId,
      code: providerCode,
    };
  }

  /**
   * Generate HMAC-SHA256 signature for OpenDelivery API
   */
  private generateSignature(
    url: string,
    queryParams: Record<string, string>,
    body: unknown,
    clientSecret: string,
  ): string {
    let signatureString = url;

    const sortedParams = Object.keys(queryParams)
      .sort()
      .filter((key) => queryParams[key] != null)
      .map((key) => `${key}=${queryParams[key]}`)
      .join('&');

    if (sortedParams) {
      signatureString += '&' + sortedParams;
    }

    if (body && typeof body === 'object' && Object.keys(body).length > 0) {
      const canonicalBody = JSON.stringify(body);
      signatureString += '&' + canonicalBody;
    }

    const hmac = crypto.createHmac('sha256', clientSecret);
    hmac.update(signatureString);
    return hmac.digest('base64');
  }

  /**
   * Setup request interceptor based on provider code
   */
  private async setupRequestInterceptor(
    credentials: ResolvedCredentials,
    config: InternalAxiosRequestConfig,
  ): Promise<InternalAxiosRequestConfig> {
    const { code, companyId, clientSecret } = credentials;
    const cacheKey = this.getCacheKey(code, companyId);

    const { token, expiresAt, diff } = await this.authService.execute(
      code,
      credentials,
      OpenDeliveryService.TOKENS.get(cacheKey),
      OpenDeliveryService.EXPIRES_AT.get(cacheKey),
      false,
    );

    OpenDeliveryService.TOKENS.set(cacheKey, token);
    OpenDeliveryService.EXPIRES_AT.set(cacheKey, expiresAt);

    if (diff) {
      this.logger.log(`[${code}] Updated token expires at: ${expiresAt}`);
    }

    config.headers.Authorization = `Bearer ${token}`;

    const providerConfig = getProviderConfig(code);
    if (providerConfig.requiresRequestSignature && clientSecret) {
      const fullUrl = (config.baseURL || '') + (config.url || '').split('?')[0];
      const queryParams = (config.params || {}) as Record<string, string>;
      const body = config.data;

      const signature = this.generateSignature(
        fullUrl,
        queryParams,
        body,
        clientSecret,
      );
      config.headers[providerConfig.signatureHeader] = signature;
    }

    return config;
  }

  /**
   * Create API instance for a provider
   */
  private async createApi(
    credentials: ResolvedCredentials,
  ): Promise<AxiosInstance> {
    const { baseUrl, clientId, clientSecret, companyId, code } = credentials;

    if (!baseUrl) {
      throw new Error(`No baseUrl for provider: ${code}`);
    }

    // For opendelivery, validate all credentials
    if (code === 'opendelivery') {
      if (!clientId || !clientSecret || !companyId) {
        throw new Error(
          'OpenDelivery requires all credentials (clientId, clientSecret, baseUrl, companyId)',
        );
      }
    }

    const api = axios.create({
      baseURL: baseUrl,
      headers: { 'Content-Type': 'application/json' },
    });

    api.interceptors.request.use(async (config) => {
      return this.setupRequestInterceptor(credentials, config);
    });

    return api;
  }

  /**
   * Get API instance based on params
   */
  public async getApi(params: GetApiParams): Promise<AxiosInstance> {
    const { integrationId, merchantId, companyId, code } = params;

    // Get credentials from integration
    const credentials = await this.getCredentialsFromIntegration(
      integrationId,
      merchantId,
      code,
    );

    if (credentials) {
      return this.createApi(credentials);
    }

    // Fallback: use company to find integration
    if (companyId) {
      const integrations =
        await this.integrationRepository.findByCompanyAndProvider(
          companyId,
          'opendelivery',
        );

      if (integrations?.length) {
        const creds = integrations[0].credentials<OpenDeliveryCredentials>();
        const integrationCode = creds.code || code || 'opendelivery';

        // Build credentials from integration
        const resolvedCreds = await this.getCredentialsFromIntegration(
          integrations[0].id.toString(),
          undefined,
          integrationCode,
        );

        if (resolvedCreds) {
          return this.createApi(resolvedCreds);
        }
      }
    }

    // Default to keeta if specified or no code
    if (code === 'keeta' || !code) {
      const globalConfig = await this.configService.getGlobalConfig('keeta');
      if (!globalConfig) {
        throw new Error('Keeta not configured');
      }

      return this.createApi({
        clientId: globalConfig.clientId,
        clientSecret: globalConfig.clientSecret,
        baseUrl: globalConfig.baseUrl,
        code: 'keeta',
      });
    }

    throw new Error(
      `Cannot create API for provider ${code} without credentials`,
    );
  }

  private mountUri<T extends RouteKeys>(
    uri: T,
    values: RouteValues[T],
  ): string {
    let parsed = Routes[uri];

    Object.keys(values).forEach((key) => {
      parsed = parsed.replace(
        `$${key}`,
        String(values[key as keyof typeof values]),
      );
    });

    this.logger.log(`Generated path: ${parsed}`);
    return parsed;
  }

  /**
   * Get path for a route with parameters
   */
  getPath<T extends keyof RouteValues>(
    route: T,
    values: RouteValues[T],
  ): string {
    return this.mountUri(route, values);
  }

  /**
   * Force token refresh for an integration
   */
  public async forceToken(integrationId: string): Promise<boolean> {
    const credentials = await this.getCredentialsFromIntegration(integrationId);

    if (!credentials) {
      this.logger.error(
        `Cannot force token: integration ${integrationId} not found`,
      );
      return false;
    }

    const result = await this.authService.forceToken(
      credentials.code,
      credentials,
    );

    // Clear cache
    const cacheKey = this.getCacheKey(credentials.code, credentials.companyId);
    OpenDeliveryService.TOKENS.delete(cacheKey);
    OpenDeliveryService.EXPIRES_AT.delete(cacheKey);

    return result;
  }

  /**
   * Get client secret for webhook validation
   */
  public async getClientSecret(
    code: string = 'keeta',
    integrationSecret?: string,
  ): Promise<string> {
    if (integrationSecret) {
      return integrationSecret;
    }

    const cacheKey = this.getCacheKey(code);
    const cached = OpenDeliveryService.SECRETS.get(cacheKey);
    if (cached) {
      return cached;
    }

    const secret = await this.authService.getClientSecret(code);
    if (secret) {
      OpenDeliveryService.SECRETS.set(cacheKey, secret);
    }
    return secret;
  }

  /**
   * Handle and log API errors
   */
  public tryError(uri: string, error: unknown): AppError | null {
    if (axios.isAxiosError(error)) {
      this.logger.error(`Error fetching ${uri}: ${error.message}`);
      this.logger.error(
        `Error response: ${JSON.stringify(error.response?.data || {})}`,
      );
      this.logger.error(`Error status: ${error.response?.status}`);
    } else {
      this.logger.error(`Error fetching ${uri}`);
      this.logger.error(error);
    }

    return null;
  }
}
