import { BadFormattedError } from '@/core/errors';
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
import { Injectable } from '@nestjs/common';

import { BlingAuthIntegration } from './bling/services';
import { FoodyDeliveryAuthIntegrations } from './foody/foody-delivery.service';
import { IFoodAuthIntegrations } from './ifood/services';
import { OpenDeliveryAuthIntegrations } from './opendelivery/services';

@Injectable()
export class AuthIntegrationService extends AuthIntegration {
  private intregrations: Map<string, AuthIntegration> = new Map();

  constructor(
    private ifood: IFoodAuthIntegrations,
    private bling: BlingAuthIntegration,
    private foodyDelivery: FoodyDeliveryAuthIntegrations,
    private opendelivery: OpenDeliveryAuthIntegrations,
  ) {
    super();

    this.intregrations.set(this.ifood.name, this.ifood);
    this.intregrations.set(this.bling.name, this.bling);
    this.intregrations.set(this.foodyDelivery.name, this.foodyDelivery);
    this.intregrations.set(this.opendelivery.name, this.opendelivery);
  }

  private getIntegration(name: string): AuthIntegration {
    const integration = this.intregrations.get(name);

    if (integration) return integration;

    throw new BadFormattedError(name, this.getNames());
  }

  name = 'manager';

  getNames(): string[] {
    return Array.from(this.intregrations.keys());
  }

  async configureCredentials(data: Credentials): Promise<boolean> {
    return this.getIntegration(data.provider).configureCredentials(data);
  }

  async generateAuthorizationUrl(data: AuthParams): Promise<string | null> {
    return this.getIntegration(data.provider).generateAuthorizationUrl(data);
  }

  async isAuthenticated(data: AuthParams): Promise<boolean> {
    return this.getIntegration(data.provider).isAuthenticated(data);
  }

  async authenticate(data: AuthParams): Promise<AuthResponse> {
    return this.getIntegration(data.provider).authenticate(data);
  }

  async callback(data: WebhookRequest): Promise<WebhookResponse> {
    return this.getIntegration(data.provider).callback(data);
  }

  async getProviderConfigurations(
    data: AuthParams,
  ): Promise<ProviderConfiguration> {
    return this.getIntegration(data.provider).getProviderConfigurations(data);
  }

  async request(data: IntegrationRequest): Promise<IntegrationResponse> {
    return this.getIntegration(data.provider).request(data);
  }
}
