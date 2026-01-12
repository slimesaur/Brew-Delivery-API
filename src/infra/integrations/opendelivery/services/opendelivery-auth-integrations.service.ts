import {
  AuthIntegration,
  AuthParams,
  AuthResponse,
  Credentials,
  IntegrationRequest,
  IntegrationResponse,
  ProviderConfiguration,
  WebhookResponse,
} from '@/domain/application/integrations';
import { IntegrationRepository } from '@/domain/application/repositories';
import { Integration } from '@/domain/enterprise/entities';
import { Injectable, Logger } from '@nestjs/common';

import {
  OpenDeliveryService,
  OpenDeliveryCredentials,
} from '../auth/api.service';
import { OpenDeliveryMerchantService } from './opendelivery-merchant.service';

export interface ConfigureOpenDeliveryParams extends Credentials {
  integrationId?: string;
  integrationName?: string;
}

@Injectable()
export class OpenDeliveryAuthIntegrations extends AuthIntegration {
  private readonly logger = new Logger(OpenDeliveryAuthIntegrations.name);

  constructor(
    private service: OpenDeliveryService,
    private integrationRepository: IntegrationRepository,
    private merchantService: OpenDeliveryMerchantService,
  ) {
    super();
  }

  name = 'opendelivery';

  async configureCredentials(
    params: ConfigureOpenDeliveryParams,
  ): Promise<boolean> {
    const { credentials, company, integrationId, integrationName } = params;
    const { merchantId, code, useProviderDelivery, clientId, clientSecret } =
      credentials as unknown as OpenDeliveryCredentials;

    if (!merchantId) {
      this.logger.error(
        `Invalid credentials for company ${company!.id.toString()}`,
      );
      return false;
    }

    const existingByMerchant =
      await this.integrationRepository.findByExternalId(
        merchantId,
        'opendelivery',
      );

    if (
      existingByMerchant &&
      existingByMerchant.id.toString() !== integrationId
    ) {
      this.logger.error(
        `OpenDelivery merchant ${merchantId} is already configured for another integration`,
      );
      throw new Error('Este merchant do OpenDelivery ja esta configurado');
    }

    const credentialsData: OpenDeliveryCredentials = {
      merchantId,
      code: code || 'opendelivery',
      useProviderDelivery: useProviderDelivery ?? false,
    };

    if (clientId && clientSecret) {
      credentialsData.clientId = clientId;
      credentialsData.clientSecret = clientSecret;
    }

    if (integrationId) {
      const integration =
        await this.integrationRepository.findById(integrationId);

      if (!integration) {
        this.logger.error(`Integration ${integrationId} not found`);
        return false;
      }

      integration.setCredentials(credentialsData);
      integration.update({ externalId: merchantId });

      await this.integrationRepository.save(integration);
      this.logger.log(`Updated OpenDelivery integration ${integrationId}`);
    } else {
      // Create new integration
      const integration = Integration.create({
        name:
          integrationName ||
          `${(code || 'OpenDelivery').toUpperCase()} - ${merchantId}`,
        provider: 'opendelivery',
        credentials: credentialsData,
        externalId: merchantId,
        companyId: company!.id,
      });

      await this.integrationRepository.create(integration);
      this.logger.log(
        `Created OpenDelivery integration for company ${company!.id.toString()}`,
      );
    }

    return true;
  }

  /**
   * Check if company has valid OpenDelivery integration
   */
  async isAuthenticated({ company }: AuthParams): Promise<boolean> {
    const integrations =
      await this.integrationRepository.findByCompanyAndProvider(
        company!.id.toString(),
        'opendelivery',
      );

    if (!integrations.length) {
      return false;
    }

    const integration = integrations[0];
    const { merchantId } = integration.credentials<OpenDeliveryCredentials>();
    return !!(merchantId && integration.isActive());
  }

  /**
   * Authenticate with OpenDelivery (refresh token)
   */
  async authenticate({ company }: AuthParams): Promise<AuthResponse> {
    const integrations =
      await this.integrationRepository.findByCompanyAndProvider(
        company!.id.toString(),
        'opendelivery',
      );

    if (!integrations.length) {
      return { success: false };
    }

    const integration = integrations[0];
    const credentials = integration.credentials<OpenDeliveryCredentials>();

    const success = await this.service.forceToken(integration.id.toString());

    return {
      success,
      metadata: {
        integrationId: integration.id.toString(),
        code: credentials.code,
        merchantId: credentials.merchantId,
        useProviderDelivery: credentials.useProviderDelivery,
      },
    };
  }

  /**
   * Generate authorization URL for merchant onboarding
   * OpenDelivery doesn't use OAuth redirect flow for authorization
   */
  async generateAuthorizationUrl(): Promise<string> {
    // OpenDelivery uses direct API integration, not OAuth redirect
    return '';
  }

  /**
   * Handle OAuth callback
   * Not used in OpenDelivery
   */
  async callback(): Promise<WebhookResponse> {
    return { success: false, redirect: '' };
  }

  /**
   * Get provider configuration for display
   */
  async getProviderConfigurations({
    company,
  }: AuthParams): Promise<ProviderConfiguration> {
    const integrations =
      await this.integrationRepository.findByCompanyAndProvider(
        company!.id.toString(),
        'opendelivery',
      );

    if (!integrations.length) {
      return {
        provider: 'opendelivery',
        isConnected: false,
        configuration: {},
        connectionStatus: 'Not configured',
      };
    }

    const integration = integrations[0];
    const credentials = integration.credentials<OpenDeliveryCredentials>();

    const isConnected = await this.isAuthenticated({
      provider: 'opendelivery',
      company,
    });

    return {
      provider: 'opendelivery',
      isConnected,
      configuration: {
        integrationId: integration.id.toString(),
        name: integration.get('name'),
        merchantId: credentials.merchantId,
        code: credentials.code,
        useProviderDelivery: credentials.useProviderDelivery,
        hasCustomCredentials: !!(
          credentials.clientId && credentials.clientSecret
        ),
      },
      connectionStatus: isConnected
        ? 'Connected'
        : 'Configuration exists but connection failed',
    };
  }

  /**
   * Handle configuration requests - proxy to merchant service
   */
  async request({
    company,
    action,
    params,
    integrationId,
  }: IntegrationRequest): Promise<IntegrationResponse> {
    const integrations =
      await this.integrationRepository.findByCompanyAndProvider(
        company!.id.toString(),
        'opendelivery',
      );

    if (!integrations.length) {
      return {
        success: false,
        error: 'No OpenDelivery integration found',
      };
    }

    const integration = integrationId
      ? integrations.find((i) => i.id.toString() === integrationId)
      : integrations[0];

    return this.merchantService.action(
      integration!.id.toString(),
      action,
      params,
    );
  }

  /**
   * Get all OpenDelivery integrations for a company
   */
  async getIntegrations(companyId: string): Promise<Integration[]> {
    return this.integrationRepository.findByCompanyAndProvider(
      companyId,
      'opendelivery',
    );
  }

  /**
   * Get a specific integration by ID
   */
  async getIntegrationById(integrationId: string): Promise<Integration | null> {
    return this.integrationRepository.findById(integrationId);
  }

  /**
   * Delete an OpenDelivery integration
   */
  async deleteIntegration(integrationId: string): Promise<void> {
    await this.integrationRepository.softDelete(integrationId);
  }
}
