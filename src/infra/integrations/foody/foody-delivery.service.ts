import {
  AuthIntegration,
  AuthParams,
  AuthResponse,
  Credentials,
  IntegrationRequest,
  IntegrationResponse,
  ProviderConfiguration,
  WebhookRequest,
  WebhookResponse,
} from '@/domain/application/integrations';
import { IntegrationRepository } from '@/domain/application/repositories';
import { Integration } from '@/domain/enterprise/entities';
import { hideToken } from '@/utils/hide-token';
import { Injectable, Logger } from '@nestjs/common';

export interface FoodyCredentials {
  token: string;
  webhook: string;
}

export interface ConfigureFoodyParams extends Credentials {
  integrationId?: string;
  integrationName?: string;
}

@Injectable()
export class FoodyDeliveryAuthIntegrations extends AuthIntegration {
  private readonly logger = new Logger(FoodyDeliveryAuthIntegrations.name);

  constructor(private integrationRepository: IntegrationRepository) {
    super();
  }

  name = 'foody-delivery';

  async configureCredentials(params: ConfigureFoodyParams): Promise<boolean> {
    const { credentials, company, integrationId, integrationName } = params;
    const { token, webhook } = credentials as unknown as FoodyCredentials;

    if (!token || !webhook) {
      this.logger.error(
        `Invalid credentials for company ${company!.id.toString()}`,
      );
      return false;
    }

    if (integrationId) {
      // Update existing integration
      const integration =
        await this.integrationRepository.findById(integrationId);
      if (!integration) {
        this.logger.error(`Integration ${integrationId} not found`);
        return false;
      }

      integration.setCredentials({ token, webhook });

      await this.integrationRepository.save(integration);
      this.logger.log(`Updated Foody Delivery integration ${integrationId}`);
    } else {
      // Create new integration
      const integration = Integration.create({
        name: integrationName || 'Foody Delivery',
        provider: 'foody-delivery',
        credentials: { token, webhook },
        externalId: token,
        companyId: company!.id,
      });

      await this.integrationRepository.create(integration);
      this.logger.log(
        `Created Foody Delivery integration for company ${company!.id.toString()}`,
      );
    }

    return true;
  }

  async isAuthenticated({ company }: AuthParams): Promise<boolean> {
    const integrations =
      await this.integrationRepository.findByCompanyAndProvider(
        company!.id.toString(),
        'foody-delivery',
      );

    if (!integrations.length) {
      return false;
    }

    const integration = integrations[0];
    const { token, webhook } = integration.credentials<FoodyCredentials>();
    return !!(token && webhook && integration.isActive());
  }

  async authenticate({ company }: AuthParams): Promise<AuthResponse> {
    const integrations =
      await this.integrationRepository.findByCompanyAndProvider(
        company!.id.toString(),
        'foody-delivery',
      );

    if (!integrations.length) {
      return { success: false };
    }

    const integration = integrations[0];
    const { token } = integration.credentials<FoodyCredentials>();

    return {
      success: true,
      metadata: {
        integrationId: integration.id.toString(),
        token,
      },
    };
  }

  async generateAuthorizationUrl(): Promise<string | null> {
    return 'https://foodydelivery.com/developers';
  }

  async callback({
    queryParams,
    company,
  }: WebhookRequest): Promise<WebhookResponse> {
    const token = queryParams?.token;

    const integrations =
      await this.integrationRepository.findByCompanyAndProvider(
        company!.id.toString(),
        'foody-delivery',
      );

    if (!integrations.length) {
      return { success: false };
    }

    const integration = integrations[0];
    const { webhook } = integration.credentials<FoodyCredentials>();

    if (token !== webhook) {
      return { success: false };
    }

    return { success: true };
  }

  async getProviderConfigurations({
    company,
  }: AuthParams): Promise<ProviderConfiguration> {
    const integrations =
      await this.integrationRepository.findByCompanyAndProvider(
        company!.id.toString(),
        'foody-delivery',
      );

    if (!integrations.length) {
      return {
        provider: 'foody-delivery',
        isConnected: false,
        configuration: {},
        connectionStatus: 'Not configured',
      };
    }

    const integration = integrations[0];
    const credentials = integration.credentials<FoodyCredentials>();

    const isConnected = await this.isAuthenticated({
      provider: 'foody-delivery',
      company,
    });

    return {
      provider: 'foody-delivery',
      isConnected,
      configuration: {
        integrationId: integration.id.toString(),
        name: integration.get('name'),
        token: hideToken(credentials.token),
        webhook: hideToken(credentials.webhook),
      },
      connectionStatus: isConnected
        ? 'Connected'
        : 'Configuration exists but connection failed',
    };
  }

  /**
   * Get all Foody Delivery integrations for a company
   */
  async getIntegrations(companyId: string): Promise<Integration[]> {
    return this.integrationRepository.findByCompanyAndProvider(
      companyId,
      'foody-delivery',
    );
  }

  /**
   * Get a specific integration by ID
   */
  async getIntegrationById(integrationId: string): Promise<Integration | null> {
    return this.integrationRepository.findById(integrationId);
  }

  /**
   * Delete a Foody Delivery integration
   */
  async deleteIntegration(integrationId: string): Promise<void> {
    await this.integrationRepository.softDelete(integrationId);
  }

  async request(_data: IntegrationRequest): Promise<IntegrationResponse> {
    return {
      success: true,
      data: [],
    };
  }
}
