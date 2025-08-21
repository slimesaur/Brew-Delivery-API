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
import { MetadataRepository } from '@/domain/application/repositories';
import { Metadata } from '@/domain/enterprise/entities';
import { hideToken } from '@/utils/hide-token';
import { Injectable, Logger } from '@nestjs/common';

import { BlingService } from '../../auth/bling.service';
import { METADATA_PROVIDER, METADATA_KEY_INVENTORY } from '../../dtos';
import { BlingOauthCallbackService } from '../bling-oauth-callback.service';

@Injectable()
export class BlingInventoryAuthIntegration extends AuthIntegration {
  private readonly logger = new Logger(BlingInventoryAuthIntegration.name);
  private readonly accountType = 'inventory' as const;
  private readonly blingUrl = 'https://www.bling.com.br';

  constructor(
    private service: BlingService,
    private oauth: BlingOauthCallbackService,
    private metadataRepository: MetadataRepository,
  ) {
    super();
  }

  name = METADATA_KEY_INVENTORY;

  async configureCredentials({
    company,
    credentials,
  }: Credentials): Promise<boolean> {
    const metadatas = await this.metadataRepository.find(
      METADATA_KEY_INVENTORY,
      METADATA_PROVIDER,
      { company: company!.id.toString() },
    );

    const { clientId, clientSecret, ...configs } = credentials;

    const isAuthConfig = Boolean(clientId) && Boolean(clientSecret);

    if (isAuthConfig && metadatas.length) {
      this.logger.log(`Deleting old metadata: ${metadatas.length}`);
      await this.metadataRepository.delete(
        metadatas.map((old) => old.id.toString()),
      );
    }

    if (isAuthConfig) {
      const metadata = Metadata.create({
        provider: METADATA_PROVIDER,
        code: METADATA_KEY_INVENTORY,
        meta: {
          ...(configs || {}),
          clientId,
          clientSecret,
        },
        companyId: company!.id,
      });

      await this.metadataRepository.create(metadata);
    } else {
      if (!metadatas.length) return false;

      await Promise.all(
        metadatas.map(async (m) => {
          const meta = m.get('meta');

          m.update({ meta: { ...meta, ...configs } });

          await this.metadataRepository.save(m);
        }),
      );
    }

    return true;
  }

  async isAuthenticated({ company }: AuthParams): Promise<boolean> {
    const token = await this.service.getToken(
      company!.id.toString(),
      this.accountType,
    );

    return Boolean(token.token);
  }

  async authenticate({ company }: AuthParams): Promise<AuthResponse> {
    const token = await this.service.getToken(
      company!.id.toString(),
      this.accountType,
    );

    return { success: Boolean(token.token) };
  }

  async generateAuthorizationUrl({ company }: AuthParams): Promise<string> {
    const metadata = await this.metadataRepository.find(
      METADATA_KEY_INVENTORY,
      METADATA_PROVIDER,
      { company: company!.id.toString() },
    );

    if (!metadata.length) {
      throw new Error('No metadata found');
    }

    const meta = metadata[0];

    return (
      this.blingUrl +
      this.service.getPath('AUTH_AUTHORIZE', {
        clientId: meta.get('meta').clientId as string,
        metaId: meta.id.toString(),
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
    const metadatas = await this.metadataRepository.find(
      METADATA_KEY_INVENTORY,
      METADATA_PROVIDER,
      { company: company!.id.toString() },
    );

    if (!metadatas?.length) {
      return {
        provider: METADATA_KEY_INVENTORY,
        isConnected: false,
        configuration: {},
        connectionStatus: 'Not configured',
      };
    }

    const [metadata] = metadatas;
    // eslint-disable-next-line @typescript-eslint/no-unused-vars
    const { clientId, clientSecret, refreshToken, tokenExpiration, ...config } =
      metadata.get('meta');

    const isConnected = await this.isAuthenticated({
      provider: METADATA_KEY_INVENTORY,
      company: company!,
    });

    const token = await this.service.getToken(
      company!.id.toString(),
      this.accountType,
    );

    return {
      provider: METADATA_KEY_INVENTORY,
      isConnected,
      configuration: {
        ...config,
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

  async request({
    company,
    action,
    params,
  }: IntegrationRequest): Promise<IntegrationResponse> {
    return this.service.action(
      company!.id.toString(),
      this.accountType,
      action,
      params,
    );
  }
}
