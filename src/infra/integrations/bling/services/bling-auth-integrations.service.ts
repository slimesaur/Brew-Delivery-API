import {
  AuthIntegration,
  AuthParams,
  AuthResponse,
  Credentials,
  ProviderConfiguration,
  WebhookRequest,
  WebhookResponse,
} from '@/domain/application/integrations';
import { MetadataRepository } from '@/domain/application/repositories';
import { Metadata } from '@/domain/enterprise/entities';
import { hideToken } from '@/utils/hide-token';
import { Injectable, Logger } from '@nestjs/common';

import { BlingService } from '../auth/api.service';
import { METADATA_KEY, METADATA_PROVIDER } from '../dtos';
import { BlingOauthCallbackService } from './bling-oauth-callback.service';

@Injectable()
export class BlingAuthIntegrations extends AuthIntegration {
  private readonly logger = new Logger(BlingAuthIntegrations.name);

  constructor(
    private service: BlingService,
    private oauth: BlingOauthCallbackService,
    private metadataRepository: MetadataRepository,
  ) {
    super();
  }

  async configureCredentials({
    company,
    credentials,
  }: Credentials): Promise<boolean> {
    const metadatas = await this.metadataRepository.find(
      METADATA_KEY,
      METADATA_PROVIDER,
      { company: company!.id.toString() },
    );

    if (metadatas.length) {
      this.logger.log(`Deleting old metadata: ${metadatas.length}`);
      await this.metadataRepository.delete(
        metadatas.map((old) => old.id.toString()),
      );
    }

    const { clientId, clientSecret } = credentials;

    const metadata = Metadata.create({
      provider: METADATA_PROVIDER,
      code: METADATA_KEY,
      meta: {
        clientId,
        clientSecret,
      },
      companyId: company!.id,
    });

    await this.metadataRepository.create(metadata);

    return true;
  }

  async isAuthenticated({ company }: AuthParams): Promise<boolean> {
    const token = await this.service.getToken(company!.id.toString());

    return Boolean(token.token);
  }

  async authenticate({ company }: AuthParams): Promise<AuthResponse> {
    const token = await this.service.getToken(company!.id.toString());

    return { success: Boolean(token.token) };
  }

  async generateAuthorizationUrl({ company }: AuthParams): Promise<string> {
    const metadata = await this.metadataRepository.find(
      METADATA_KEY,
      METADATA_PROVIDER,
      { company: company!.id.toString() },
    );

    if (!metadata.length) {
      throw new Error('No metadata found');
    }

    const meta = metadata[0];

    return this.service.getPath('AUTH_AUTHORIZE', {
      clientId: meta.get('meta').clientId as string,
      metaId: meta.id.toString(),
    });
  }

  async callback({ queryParams }: WebhookRequest): Promise<WebhookResponse> {
    const { state, code } = queryParams!;

    const redirect = await this.oauth.execute(state, code);

    return { success: true, redirect };
  }

  async getProviderConfigurations({
    provider,
    company,
  }: AuthParams): Promise<ProviderConfiguration> {
    const metadatas = await this.metadataRepository.find(
      METADATA_KEY,
      METADATA_PROVIDER,
      { company: company!.id.toString() },
    );

    if (!metadatas?.length) {
      return {
        provider: 'bling',
        isConnected: false,
        configuration: {},
        connectionStatus: 'Not configured',
      };
    }

    const [metadata] = metadatas;
    const { clientId, clientSecret } = metadata.get('meta');

    const isConnected = await this.isAuthenticated({ provider, company });
    const token = await this.service.getToken(company!.id.toString());

    return {
      provider: 'bling',
      isConnected,
      configuration: {
        clientId,
        clientSecret: hideToken(clientSecret),
        hasToken: Boolean(token.token),
        tokenExpiration: token.expiresAt,
      },
      connectionStatus: isConnected
        ? 'Connected'
        : 'Configuration exists but not authenticated',
    };
  }
}
