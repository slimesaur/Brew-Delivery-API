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

import { IFoodService } from '../auth/api.service';

export interface IFoodCredentials {
  ifoodId: string;
  storeType: 'food' | 'grocery';
  useIfoodDelivery?: boolean;
}

export interface ConfigureIFoodParams extends Credentials {
  integrationId?: string;
  integrationName?: string;
}

@Injectable()
export class IFoodAuthIntegrations extends AuthIntegration {
  private readonly logger = new Logger(IFoodAuthIntegrations.name);

  constructor(
    private service: IFoodService,
    private integrationRepository: IntegrationRepository,
  ) {
    super();
  }

  name = 'ifood';

  async configureCredentials(params: ConfigureIFoodParams): Promise<boolean> {
    const { credentials, company, integrationId, integrationName } = params;
    const { ifoodId, storeType, useIfoodDelivery } =
      credentials as unknown as IFoodCredentials;

    if (!ifoodId || !storeType) {
      this.logger.error(
        `Invalid credentials for company ${company!.id.toString()}`,
      );
      return false;
    }

    // Check if merchantId already exists in another integration
    const existingByMerchant =
      await this.integrationRepository.findByExternalId(ifoodId, 'ifood');

    if (
      existingByMerchant &&
      existingByMerchant.id.toString() !== integrationId
    ) {
      this.logger.error(
        `iFood merchant ${ifoodId} is already configured for another integration`,
      );
      throw new Error('Este merchant do iFood já está configurado');
    }

    if (integrationId) {
      // Update existing integration
      const integration =
        await this.integrationRepository.findById(integrationId);
      if (!integration) {
        this.logger.error(`Integration ${integrationId} not found`);
        return false;
      }

      integration.setCredentials({
        ifoodId,
        storeType,
        useIfoodDelivery: useIfoodDelivery ?? false,
      });
      integration.update({ externalId: ifoodId });

      await this.integrationRepository.save(integration);
      this.logger.log(`Updated iFood integration ${integrationId}`);
    } else {
      // Create new integration
      const integration = Integration.create({
        name: integrationName || `iFood - ${ifoodId}`,
        provider: 'ifood',
        credentials: {
          ifoodId,
          storeType,
          useIfoodDelivery: useIfoodDelivery ?? false,
        },
        externalId: ifoodId,
        companyId: company!.id,
      });

      await this.integrationRepository.create(integration);
      this.logger.log(
        `Created iFood integration for company ${company!.id.toString()}`,
      );
    }

    return true;
  }

  async isAuthenticated({ company }: AuthParams): Promise<boolean> {
    const integrations =
      await this.integrationRepository.findByCompanyAndProvider(
        company!.id.toString(),
        'ifood',
      );

    if (!integrations.length) {
      return false;
    }

    const integration = integrations[0];
    const { ifoodId, storeType } = integration.credentials<IFoodCredentials>();
    return !!(ifoodId && storeType && integration.isActive());
  }

  async authenticate({ company }: AuthParams): Promise<AuthResponse> {
    const integrations =
      await this.integrationRepository.findByCompanyAndProvider(
        company!.id.toString(),
        'ifood',
      );

    if (!integrations.length) {
      return { success: false };
    }

    const integration = integrations[0];
    const credentials = integration.credentials<IFoodCredentials>();
    const success = await this.service.forceToken(credentials.storeType);

    return {
      success,
      metadata: {
        integrationId: integration.id.toString(),
        storeType: credentials.storeType,
        ifoodId: credentials.ifoodId,
        useIfoodDelivery: credentials.useIfoodDelivery,
      },
    };
  }

  async generateAuthorizationUrl(): Promise<string> {
    return 'https://portal.ifood.com.br';
  }

  async callback(): Promise<WebhookResponse> {
    return { success: false, redirect: 'https://portal.ifood.com.br' };
  }

  async getProviderConfigurations({
    company,
  }: AuthParams): Promise<ProviderConfiguration> {
    const integrations =
      await this.integrationRepository.findByCompanyAndProvider(
        company!.id.toString(),
        'ifood',
      );

    if (!integrations.length) {
      return {
        provider: 'ifood',
        isConnected: false,
        configuration: {},
        connectionStatus: 'Not configured',
      };
    }

    const integration = integrations[0];
    const credentials = integration.credentials<IFoodCredentials>();

    const isConnected = await this.isAuthenticated({
      provider: 'ifood',
      company,
    });

    return {
      provider: 'ifood',
      isConnected,
      configuration: {
        integrationId: integration.id.toString(),
        name: integration.get('name'),
        ifoodId: credentials.ifoodId,
        storeType: credentials.storeType,
        useIfoodDelivery: credentials.useIfoodDelivery,
      },
      connectionStatus: isConnected
        ? 'Connected'
        : 'Configuration exists but connection failed',
    };
  }

  async request(_data: IntegrationRequest): Promise<IntegrationResponse> {
    // iFood doesn't need configuration requests like Bling
    // Return empty data for all actions
    return {
      success: true,
      data: [],
    };
  }

  /**
   * Get all iFood integrations for a company
   */
  async getIntegrations(companyId: string): Promise<Integration[]> {
    return this.integrationRepository.findByCompanyAndProvider(
      companyId,
      'ifood',
    );
  }

  /**
   * Get a specific integration by ID
   */
  async getIntegrationById(integrationId: string): Promise<Integration | null> {
    return this.integrationRepository.findById(integrationId);
  }

  /**
   * Delete an iFood integration
   */
  async deleteIntegration(integrationId: string): Promise<void> {
    await this.integrationRepository.softDelete(integrationId);
  }
}
