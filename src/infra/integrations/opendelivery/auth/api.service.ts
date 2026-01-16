import { AppError } from '@/core/errors/app-error';
import { IntegrationRepository } from '@/domain/application/repositories';
import { EnvService } from '@/infra/env/env.service';
import { setupDebugInterceptors } from '@/utils/setup-debug-interceptors-axios';
import { Injectable, Logger } from '@nestjs/common';
import axios, { AxiosInstance, InternalAxiosRequestConfig } from 'axios';
import * as crypto from 'crypto';

import {
  OpenDeliveryConfigService,
  getProviderConfig,
  ResolvedAuthCredentials,
} from '../configs';
import { RouteKeys, Routes, RouteValues } from '../dtos';
import { OpenDeliveryAuthService } from './auth.service';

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
type ResolvedCredentials = ResolvedAuthCredentials;

@Injectable()
export class OpenDeliveryService {
  // Unified cache
  private static TOKENS: Map<string, string> = new Map();
  private static EXPIRES_AT: Map<string, Date> = new Map();
  private static SECRETS: Map<string, string> = new Map();

  private readonly logger = new Logger(OpenDeliveryService.name);

  constructor(
    private configService: OpenDeliveryConfigService,
    private authService: OpenDeliveryAuthService,
    private integrationRepository: IntegrationRepository,
    private envService: EnvService,
  ) {}

  /**
   * Get cache key for a provider based on tokenScope
   * - global: '{code}' (single token for all)
   * - merchant: '{code}-{merchantId|companyId}' (token per merchant/company)
   */
  private getCacheKey(
    code: string,
    companyId?: string,
    merchantId?: string,
  ): string {
    const config = getProviderConfig(code);
    const tokenScope = config.tokenScope || 'merchant';

    if (tokenScope === 'global') {
      return code;
    }
    return `${code}-${merchantId || companyId}`;
  }

  /**
   * Get credentials from integration using centralized resolver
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
    const externalId = integration.get('externalId')?.toString();
    const companyId = integration.get('companyId')?.toString();

    if (!companyId) {
      this.logger.error('Integration has no companyId');
      return undefined;
    }

    // Use centralized credential resolver
    const resolved = await this.configService.resolveAuthCredentials(
      providerCode,
      {
        companyId,
        merchantId: externalId,
        clientId: credentials.clientId,
        clientSecret: credentials.clientSecret,
        baseUrl: credentials.baseUrl,
      },
    );

    if (!resolved) {
      return undefined;
    }

    return resolved;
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
    const { code, companyId, merchantId, clientSecret, tokenScope } =
      credentials;
    const cacheKey = this.getCacheKey(code, companyId, merchantId);

    const { token, expiresAt, diff } = await this.authService.execute(
      code,
      { ...credentials, tokenScope },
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

    setupDebugInterceptors(
      api,
      this.envService.get('NODE_ENV'),
      'OP',
      this.logger,
    );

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

    // Default to global providers (keeta, 99) if specified or no code
    if (code === 'keeta' || code === '99' || !code) {
      const providerCode = code || 'keeta';
      const resolved =
        await this.configService.resolveAuthCredentials(providerCode);

      if (!resolved) {
        throw new Error(`${providerCode} not configured`);
      }

      return this.createApi(resolved);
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
    const cacheKey = this.getCacheKey(
      credentials.code,
      credentials.companyId,
      credentials.merchantId,
    );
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
