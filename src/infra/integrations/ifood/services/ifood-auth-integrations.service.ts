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
import { MetadataRepository } from '@/domain/application/repositories';
import { Metadata } from '@/domain/enterprise/entities';
import { Injectable, Logger } from '@nestjs/common';
import axios from 'axios';

import { IFoodService } from '../auth/api.service';

@Injectable()
export class IFoodAuthIntegrations extends AuthIntegration {
  private readonly METADATA_KEY = 'ifood-integration';
  private readonly METADATA_PROVIDER = 'ifood';
  private readonly logger = new Logger(IFoodAuthIntegrations.name);

  constructor(
    private service: IFoodService,
    private metadataRepository: MetadataRepository,
  ) {
    super();
  }

  name = 'ifood';

  async configureCredentials({
    credentials,
    company,
  }: Credentials): Promise<boolean> {
    const { ifoodId, storeType, useIfoodDelivery } = credentials;

    if (!ifoodId || !storeType) {
      this.logger.error(
        `Invalid credentials for company ${company!.id.toString()}`,
      );
      return false;
    }

    const metadatas = await this.metadataRepository.find(
      this.METADATA_KEY,
      this.METADATA_PROVIDER,
      { company: company!.id.toString() },
    );

    if (metadatas.length) {
      this.logger.log(`Deleting old metadata: ${metadatas.length}`);
      await this.metadataRepository.delete(
        metadatas.map((old) => old.id.toString()),
      );
    }

    const metadata = Metadata.create({
      provider: this.METADATA_PROVIDER,
      code: this.METADATA_KEY,
      meta: {
        ifoodId,
        storeType, // 'food' | 'grocery'
        useIfoodDelivery: useIfoodDelivery,
      },
      companyId: company!.id,
    });

    await this.metadataRepository.create(metadata);

    return true;
  }

  async isAuthenticated({ company }: AuthParams): Promise<boolean> {
    const metadatas = await this.metadataRepository.find(
      this.METADATA_KEY,
      this.METADATA_PROVIDER,
      { company: company!.id.toString() },
    );

    if (!metadatas?.length) {
      return false;
    }

    const [metadata] = metadatas;
    const { ifoodId, storeType } = metadata.get('meta');

    if (!ifoodId || !storeType) return false;

    const uri = this.service.getPath('MERCHANT_STATUS', {
      merchantId: ifoodId,
    });

    try {
      const api = this.service.api(storeType);

      await api.get(uri);

      return true;
    } catch (error) {
      if (axios.isAxiosError(error)) {
        this.logger.error(`Error fetching ${uri}: ${error.message}`);
        this.logger.error(
          `Error fetching ${uri}: ${JSON.stringify(error.response?.data || {})}`,
        );
        this.logger.error(`Error fetching ${uri}: ${error.response?.status}`);
      } else {
        this.logger.error(`Error fetching ${uri}`);

        this.logger.error(error);
      }

      return false;
    }
  }

  async authenticate({ company }: AuthParams): Promise<AuthResponse> {
    const metadatas = await this.metadataRepository.find(
      this.METADATA_KEY,
      this.METADATA_PROVIDER,
      { company: company!.id.toString() },
    );

    if (!metadatas?.length) {
      return { success: false };
    }

    const [metadata] = metadatas;
    const { storeType } = metadata.get('meta');

    const success = await this.service.forceToken(storeType);

    return {
      success,
      metadata: {
        storeType,
        ifoodId: metadata.get('meta').ifoodId,
        useIfoodDelivery: metadata.get('meta').useIfoodDelivery,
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
    const metadatas = await this.metadataRepository.find(
      this.METADATA_KEY,
      this.METADATA_PROVIDER,
      { company: company!.id.toString() },
    );

    if (!metadatas?.length) {
      return {
        provider: 'ifood',
        isConnected: false,
        configuration: {},
        connectionStatus: 'Not configured',
      };
    }

    const [metadata] = metadatas;
    const { ifoodId, storeType, useIfoodDelivery } = metadata.get('meta');

    const isConnected = await this.isAuthenticated({
      provider: 'ifood',
      company,
    });

    return {
      provider: 'ifood',
      isConnected,
      configuration: {
        ifoodId,
        storeType,
        useIfoodDelivery,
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
}
