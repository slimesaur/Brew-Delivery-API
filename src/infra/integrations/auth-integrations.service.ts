import { BadFormattedError } from '@/core/errors';
import {
  AuthIntegration,
  AuthParams,
  AuthResponse,
  Credentials,
  ProviderConfiguration,
  WebhookRequest,
  WebhookResponse,
} from '@/domain/application/integrations';
import { Injectable } from '@nestjs/common';

import { BlingAuthIntegrations } from './bling/services';
import { FoodyDeliveryAuthIntegrations } from './foody/foody-delivery.service';
import { IFoodAuthIntegrations } from './ifood/services';

@Injectable()
export class AuthIntegrationService extends AuthIntegration {
  constructor(
    private ifood: IFoodAuthIntegrations,
    private bling: BlingAuthIntegrations,
    private foodyDelivery: FoodyDeliveryAuthIntegrations,
  ) {
    super();
  }

  private getIntegration(name: string): AuthIntegration {
    switch (name) {
      case 'ifood':
        return this.ifood;
      case 'bling':
        return this.bling;
      case 'foody-delivery':
        return this.foodyDelivery;
      default:
        throw new BadFormattedError(name, ['ifood', 'bling', 'foody-delivery']);
    }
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
}
