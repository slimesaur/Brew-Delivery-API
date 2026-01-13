import { MetadataRepository } from '@/domain/application/repositories';
import { Injectable, Logger } from '@nestjs/common';

import {
  OpenDeliveryGlobalConfig,
  OpenDeliveryProviderConfig,
  OpenDeliveryCredentials,
} from './types';

import {
  getProviderConfig,
  getGlobalConfigCode,
  PROVIDER_CONFIGS,
} from './index';

/**
 * Resolved credentials for authentication with token scope information
 */
export interface ResolvedAuthCredentials {
  clientId: string;
  clientSecret: string;
  baseUrl: string;
  companyId?: string;
  merchantId?: string;
  code: string;
  tokenScope: 'global' | 'merchant';
}

/**
 * Service for managing Open Delivery configurations
 *
 * Configuration hierarchy:
 * 1. Integration credentials (per-store, multi-tenant mode)
 * 2. Metadata global config (per-provider, stored in database)
 * 3. Provider config (static, hardcoded defaults)
 */
@Injectable()
export class OpenDeliveryConfigService {
  private readonly logger = new Logger(OpenDeliveryConfigService.name);
  private readonly METADATA_PROVIDER = 'opendelivery';

  constructor(private metadataRepository: MetadataRepository) {}

  /**
   * Get static provider configuration by code
   * These are hardcoded configurations that define provider behavior
   */
  getProviderConfig(code: string): OpenDeliveryProviderConfig {
    return getProviderConfig(code);
  }

  /**
   * Get all registered provider codes
   */
  getProviderCodes(): string[] {
    return Object.keys(PROVIDER_CONFIGS);
  }

  /**
   * Get global configuration from Metadata table
   * Returns null if not configured
   */
  async getGlobalConfig(
    providerCode: string,
  ): Promise<OpenDeliveryGlobalConfig | null> {
    const metadataCode = getGlobalConfigCode(providerCode);

    const metadata = await this.metadataRepository.find(
      metadataCode,
      this.METADATA_PROVIDER,
    );

    if (metadata.length === 0) {
      this.logger.debug(`No global config found for provider: ${providerCode}`);
      return null;
    }

    const meta = metadata[0].get('meta') as OpenDeliveryGlobalConfig;

    if (!meta.baseUrl || !meta.clientId || !meta.clientSecret) {
      this.logger.warn(
        `Incomplete global config for provider: ${providerCode}`,
      );
      return null;
    }

    return meta;
  }

  /**
   * Get complete credentials for making API calls
   *
   * For 'opendelivery' provider: ALL credentials MUST come from integrationCredentials
   * For other providers (keeta, etc.): credentials come from Metadata
   *
   * @param providerCode - The provider code (e.g., 'keeta', 'opendelivery')
   * @param integrationCredentials - Optional credentials from Integration entity (required for 'opendelivery')
   */
  async getCredentials(
    providerCode: string,
    integrationCredentials?: {
      clientId?: string;
      clientSecret?: string;
      baseUrl?: string;
    },
  ): Promise<OpenDeliveryCredentials | null> {
    if (providerCode === 'opendelivery') {
      if (
        !integrationCredentials?.clientId ||
        !integrationCredentials?.clientSecret ||
        !integrationCredentials?.baseUrl
      ) {
        this.logger.error(
          'Provider opendelivery requires all credentials (clientId, clientSecret, baseUrl) from integration',
        );
        return null;
      }

      return {
        clientId: integrationCredentials.clientId,
        clientSecret: integrationCredentials.clientSecret,
        baseUrl: integrationCredentials.baseUrl,
        code: providerCode,
      };
    }

    const globalConfig = await this.getGlobalConfig(providerCode);

    if (!globalConfig) {
      this.logger.error(
        `No global config in Metadata for provider: ${providerCode}`,
      );
      return null;
    }

    return {
      clientId: globalConfig.clientId,
      clientSecret: globalConfig.clientSecret,
      baseUrl: globalConfig.baseUrl,
      code: providerCode,
      appId: globalConfig.appId,
    };
  }

  /**
   * Check if a provider is configured (has global config in Metadata)
   */
  async isConfigured(providerCode: string): Promise<boolean> {
    const config = await this.getGlobalConfig(providerCode);
    return config !== null;
  }

  /**
   * Get client secret for signature validation
   * Used by webhook service to validate incoming requests
   *
   * @param providerCode - The provider code
   * @param integrationSecret - Optional secret from Integration entity
   */
  async getClientSecret(
    providerCode: string,
    integrationSecret?: string,
  ): Promise<string | null> {
    // Priority 1: Use integration-specific secret
    if (integrationSecret) {
      return integrationSecret;
    }

    // Priority 2: Use global config secret
    const globalConfig = await this.getGlobalConfig(providerCode);
    return globalConfig?.clientSecret || null;
  }

  /**
   * Resolve credentials for authentication
   *
   * Handles different credential strategies:
   * - opendelivery: All credentials from Integration entity
   * - 99: Global credentials with clientId template (${clientId}_${merchantId})
   * - keeta: Global credentials, single token for all
   *
   * @param providerCode - The provider code (e.g., 'keeta', '99', 'opendelivery')
   * @param integrationData - Data from Integration entity
   */
  async resolveAuthCredentials(
    providerCode: string,
    integrationData?: {
      companyId?: string;
      merchantId?: string;
      clientId?: string;
      clientSecret?: string;
      baseUrl?: string;
    },
  ): Promise<ResolvedAuthCredentials | null> {
    const providerConfig = getProviderConfig(providerCode);
    const tokenScope = providerConfig.tokenScope || 'merchant';

    // OpenDelivery: all credentials from Integration
    if (providerCode === 'opendelivery') {
      if (
        !integrationData?.clientId ||
        !integrationData?.clientSecret ||
        !integrationData?.baseUrl
      ) {
        this.logger.error(
          'Provider opendelivery requires all credentials from integration',
        );
        return null;
      }

      return {
        clientId: integrationData.clientId,
        clientSecret: integrationData.clientSecret,
        baseUrl: integrationData.baseUrl,
        companyId: integrationData.companyId,
        merchantId: integrationData.merchantId,
        code: providerCode,
        tokenScope,
      };
    }

    // Providers with global credentials (keeta, 99)
    const globalConfig = await this.getGlobalConfig(providerCode);
    if (!globalConfig) {
      this.logger.error(`No global config for provider: ${providerCode}`);
      return null;
    }

    let clientId = globalConfig.clientId;

    // Apply template if configured (99 uses ${clientId}_${merchantId})
    if (providerConfig.clientIdTemplate && integrationData?.merchantId) {
      clientId = providerConfig.clientIdTemplate
        .replace('${clientId}', globalConfig.clientId)
        .replace('${merchantId}', integrationData.merchantId);
    }

    return {
      clientId,
      clientSecret: globalConfig.clientSecret,
      baseUrl: globalConfig.baseUrl,
      companyId: integrationData?.companyId,
      merchantId: integrationData?.merchantId,
      code: providerCode,
      tokenScope,
    };
  }
}
