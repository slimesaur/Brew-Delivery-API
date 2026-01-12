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

import { BlingService } from '../auth/bling.service';
import { BlingOauthCallbackService } from './bling-oauth-callback.service';

export type BlingModule = 'orders' | 'inventory' | 'invoice';

export interface BlingCredentials {
  clientId: string;
  clientSecret: string;
  refreshToken?: string;
  expiresAt?: Date;
  modules: BlingModule[];
  // Configuration values
  sellerId?: number;
  sellerName?: string;
  paymentId?: number;
  paymentName?: string;
  depositId?: number;
  depositName?: string;
  customerId?: number;
  blingId?: string;
  [key: string]: any;
}

export interface ConfigureBlingParams extends Credentials {
  integrationId?: string;
  integrationName?: string;
}

@Injectable()
export class BlingAuthIntegration extends AuthIntegration {
  private readonly logger = new Logger(BlingAuthIntegration.name);
  private readonly blingUrl = 'https://www.bling.com.br';

  constructor(
    private service: BlingService,
    private oauth: BlingOauthCallbackService,
    private integrationRepository: IntegrationRepository,
  ) {
    super();
  }

  name = 'bling';

  async configureCredentials(params: ConfigureBlingParams): Promise<boolean> {
    const { company, credentials, integrationId, integrationName } = params;
    let { clientId, clientSecret, modules } =
      credentials as unknown as BlingCredentials;

    if (integrationId) {
      const integration =
        await this.integrationRepository.findById(integrationId);

      if (!integration) {
        this.logger.error(`Integration ${integrationId} not found`);
        return false;
      }

      const storaged = integration.credentials<BlingCredentials>();

      clientId = clientId || storaged?.clientId;
      clientSecret = clientSecret || storaged?.clientSecret;
      modules = modules || storaged?.modules;

      if (!clientId || !clientSecret) {
        this.logger.error(
          `Invalid credentials for company ${company!.id.toString()}`,
        );
        return false;
      }

      if (!modules?.length) {
        this.logger.error(
          `At least one module must be selected for company ${company!.id.toString()}`,
        );
        return false;
      }

      integration.setCredentials({
        ...credentials,
        clientId,
        clientSecret,
        modules,
      });

      await this.integrationRepository.save(integration);
      this.logger.log(`Updated Bling integration ${integrationId}`);
    } else {
      if (!clientId || !clientSecret) {
        this.logger.error(
          `Invalid credentials for company ${company!.id.toString()}`,
        );
        return false;
      }

      if (!modules?.length) {
        this.logger.error(
          `At least one module must be selected for company ${company!.id.toString()}`,
        );
        return false;
      }

      const integration = Integration.create({
        name: integrationName || `Bling - ${modules.join(', ')}`,
        provider: 'bling',
        credentials: {
          ...credentials,
          clientId,
          clientSecret,
          modules,
        },
        externalId: clientId,
        companyId: company!.id,
      });

      await this.integrationRepository.create(integration);
      this.logger.log(
        `Created Bling integration for company ${company!.id.toString()} with modules: ${modules.join(', ')}`,
      );
    }

    return true;
  }

  async isAuthenticated({
    company,
    integrationId,
  }: AuthParams): Promise<boolean> {
    const integrations =
      await this.integrationRepository.findByCompanyAndProvider(
        company!.id.toString(),
        'bling',
      );

    if (integrations.length === 0) {
      return false;
    }

    if (integrationId) {
      const integration = integrations.find(
        (i) => i.id.toString() === integrationId,
      );

      if (integration) {
        const token = await this.service.getToken(integration.id.toString());
        if (token.token) return true;
      }
    } else {
      for (const integration of integrations) {
        const token = await this.service.getToken(integration.id.toString());
        if (token.token) return true;
      }
    }

    return false;
  }

  async authenticate({
    company,
    integrationId,
  }: AuthParams): Promise<AuthResponse> {
    const isAuthenticated = await this.isAuthenticated({
      provider: 'bling',
      company: company!,
      integrationId,
    });

    return { success: isAuthenticated };
  }

  async generateAuthorizationUrl({
    company,
    integrationId,
  }: AuthParams & { integrationId?: string }): Promise<string> {
    let integration: Integration | null = null;

    if (integrationId) {
      integration = await this.integrationRepository.findById(integrationId);
    } else {
      const integrations =
        await this.integrationRepository.findByCompanyAndProvider(
          company!.id.toString(),
          'bling',
        );
      integration = integrations[0] || null;
    }

    if (!integration) {
      throw new Error('No Bling integration found');
    }

    const { clientId } = integration.credentials<BlingCredentials>();

    return (
      this.blingUrl +
      this.service.getPath('AUTH_AUTHORIZE', {
        clientId,
        metaId: integration.id.toString(),
      })
    );
  }

  async callback({ queryParams }: WebhookRequest): Promise<WebhookResponse> {
    const { state, code } = queryParams!;

    const redirect = await this.oauth.execute(state, code);

    return { success: true, redirect };
  }

  async getProviderConfigurations({
    company,
  }: AuthParams): Promise<ProviderConfiguration> {
    const integrations =
      await this.integrationRepository.findByCompanyAndProvider(
        company!.id.toString(),
        'bling',
      );

    if (integrations.length === 0) {
      return {
        provider: 'bling',
        isConnected: false,
        configuration: {},
        connectionStatus: 'Not configured',
      };
    }

    const integration = integrations[0];
    const credentials = integration.credentials<BlingCredentials>();
    const { clientId, clientSecret, modules, ...config } = credentials;

    const isConnected = await this.isAuthenticated({
      provider: 'bling',
      company: company!,
    });

    // Get token info
    const tokenInfo = await this.service.getToken(integration.id.toString());

    return {
      provider: 'bling',
      isConnected,
      configuration: {
        integrationId: integration.id.toString(),
        name: integration.get('name'),
        clientId,
        clientSecret: hideToken(clientSecret),
        modules,
        hasToken: Boolean(tokenInfo?.token),
        tokenExpiration: tokenInfo?.expiresAt,
        ...config,
      },
      connectionStatus: isConnected
        ? 'Connected'
        : 'Configuration exists but not authenticated',
    };
  }

  /**
   * Check if a specific module is enabled for the company
   */
  async hasModule(companyId: string, module: BlingModule): Promise<boolean> {
    const integrations =
      await this.integrationRepository.findByCompanyAndProvider(
        companyId,
        'bling',
      );

    if (integrations.length === 0) {
      return false;
    }

    const { modules } = integrations[0].credentials<BlingCredentials>();
    return modules?.includes(module) ?? false;
  }

  /**
   * Check if a specific module is enabled for an integration
   */
  async integrationHasModule(
    integrationId: string,
    module: BlingModule,
  ): Promise<boolean> {
    const integration =
      await this.integrationRepository.findById(integrationId);

    if (!integration) {
      return false;
    }

    const { modules } = integration.credentials<BlingCredentials>();
    return modules?.includes(module) ?? false;
  }

  /**
   * Get all Bling integrations for a company
   */
  async getIntegrations(companyId: string): Promise<Integration[]> {
    return this.integrationRepository.findByCompanyAndProvider(
      companyId,
      'bling',
    );
  }

  /**
   * Get a specific integration by ID
   */
  async getIntegrationById(integrationId: string): Promise<Integration | null> {
    return this.integrationRepository.findById(integrationId);
  }

  /**
   * Delete a Bling integration
   */
  async deleteIntegration(integrationId: string): Promise<void> {
    await this.integrationRepository.softDelete(integrationId);
  }

  /**
   * Get the first integration for a company that has a specific module enabled
   */
  async getIntegrationForModule(
    companyId: string,
    module: BlingModule,
  ): Promise<Integration | null> {
    const integrations =
      await this.integrationRepository.findByCompanyAndProvider(
        companyId,
        'bling',
      );

    for (const integration of integrations) {
      const { modules } = integration.credentials<BlingCredentials>();
      if (modules?.includes(module) && integration.status === 'ACTIVE') {
        return integration;
      }
    }

    return null;
  }

  async request({
    company,
    action,
    params,
  }: IntegrationRequest): Promise<IntegrationResponse> {
    // Get the first available integration for this company
    const integrations =
      await this.integrationRepository.findByCompanyAndProvider(
        company!.id.toString(),
        'bling',
      );

    if (integrations.length === 0) {
      return {
        success: false,
        error: 'No Bling integration found',
      };
    }

    const integration = integrations[0];

    return this.service.action(integration.id.toString(), action, params);
  }
}
