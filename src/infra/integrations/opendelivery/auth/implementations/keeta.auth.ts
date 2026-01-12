import { MetadataRepository } from '@/domain/application/repositories';
import { Metadata } from '@/domain/enterprise/entities';
import { Injectable, Logger } from '@nestjs/common';
import axios, { AxiosInstance } from 'axios';

import { OpenDeliveryConfigService, getProviderConfig } from '../../configs';
import { Routes } from '../../dtos';
import {
  IOpenDeliveryAuth,
  OpenDeliveryAuthCredentials,
  OpenDeliveryTokenResult,
} from './types';

/**
 * Keeta Authentication Implementation (Global Token)
 *
 * Token storage: Global (single token shared across all companies)
 * Credentials: Come from Metadata (configured once for the software)
 */
@Injectable()
export class KeetaAuth implements IOpenDeliveryAuth {
  private readonly METADATA_PROVIDER = 'opendelivery';
  private readonly METADATA_KEY = 'keeta-auth';
  private readonly logger = new Logger(KeetaAuth.name);

  constructor(
    private configService: OpenDeliveryConfigService,
    private metadataRepository: MetadataRepository,
  ) {}

  private createApi(baseUrl: string): AxiosInstance {
    return axios.create({ baseURL: baseUrl });
  }

  async execute(
    _credentials: OpenDeliveryAuthCredentials,
    token?: string,
    expiresAt?: Date,
    force = false,
  ): Promise<OpenDeliveryTokenResult> {
    const now = new Date();
    now.setSeconds(now.getSeconds() + 5 * 60); // 5 minute buffer

    // Return existing token if still valid
    if (!force && token && expiresAt && expiresAt > now) {
      this.logger.log(`[Keeta] Token expires at: ${expiresAt}`);
      return { token, expiresAt, diff: false };
    }

    // Get global credentials from Metadata
    const credentials = await this.configService.getCredentials('keeta');

    if (!credentials) {
      this.logger.error('[Keeta] Not configured - missing credentials');
      return { token: '', expiresAt: new Date(), diff: false };
    }

    // Check for valid global token in storage
    const storages = await this.metadataRepository.find(
      this.METADATA_KEY,
      this.METADATA_PROVIDER,
    );

    const hasTokenValid = storages.find((old) => {
      const storedExpiresAt = old.get('expiresAt');
      return storedExpiresAt && storedExpiresAt > now;
    });

    if (!force && hasTokenValid) {
      const meta = hasTokenValid.get('meta');
      const accessToken = meta.access_token;
      const storedExpiresAt = hasTokenValid.get('expiresAt') || now;

      this.logger.log(`[Keeta] Token expires at: ${storedExpiresAt}`);

      return {
        token: accessToken,
        expiresAt: storedExpiresAt,
        diff: true,
      };
    }

    // Clean up old tokens
    if (storages.length) {
      this.logger.log(`[Keeta] Deleting old metadata: ${storages.length}`);
      await this.metadataRepository.delete(
        storages.map((old) => old.id.toString()),
      );
    }

    // Request new token
    try {
      const providerConfig = getProviderConfig('keeta');
      const api = this.createApi(credentials.baseUrl);

      const payload = {
        grant_type: providerConfig.grantType,
        client_id: credentials.clientId,
        client_secret: credentials.clientSecret,
      };

      this.logger.log(`[Keeta] Authenticating with API: ${Routes.AUTH}`);

      const { data } = await api.post(Routes.AUTH, payload, {
        headers: { 'Content-Type': 'application/json' },
      });

      const newExpiresAt = new Date();
      newExpiresAt.setSeconds(newExpiresAt.getSeconds() + data.expires_in);

      this.logger.log(`[Keeta] Creating new token expires at: ${newExpiresAt}`);

      const tokenMetadata = Metadata.create({
        provider: this.METADATA_PROVIDER,
        code: this.METADATA_KEY,
        expiresAt: newExpiresAt,
        meta: data,
        companyId: null, // Global token
      });

      await this.metadataRepository.create(tokenMetadata);

      return { token: data.access_token, expiresAt: newExpiresAt, diff: true };
    } catch (error) {
      if (axios.isAxiosError(error)) {
        this.logger.error(`[Keeta] Error authenticating: ${error.message}`);
        this.logger.error(
          `[Keeta] Error response: ${JSON.stringify(error.response?.data || {})}`,
        );
        this.logger.error(`[Keeta] Error status: ${error.response?.status}`);
      } else {
        this.logger.error('[Keeta] Error authenticating');
        this.logger.error(error);
      }

      return { token: '', expiresAt: new Date(), diff: false };
    }
  }

  async getClientSecret(
    _credentials?: OpenDeliveryAuthCredentials,
  ): Promise<string> {
    const secret = await this.configService.getClientSecret('keeta');
    return secret || '';
  }
}
