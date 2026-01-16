import { UniqueEntityID } from '@/core/entities/unique-entity-id';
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
 * Open Delivery Authentication Implementation
 *
 * Supports both token scopes:
 * - global: Single token shared across all companies (keeta)
 * - merchant: Token per merchant/company (99, opendelivery)
 *
 * This is the centralized auth implementation for all OpenDelivery providers.
 */
@Injectable()
export class OpenDeliveryAuth implements IOpenDeliveryAuth {
  private readonly METADATA_PROVIDER = 'opendelivery';
  private readonly logger = new Logger(OpenDeliveryAuth.name);

  constructor(
    private configService: OpenDeliveryConfigService,
    private metadataRepository: MetadataRepository,
  ) {}

  /**
   * Generate metadata key based on token scope
   * - Global: '{code}-auth' (single key for all)
   * - Merchant: '{code}-auth-{identifier}' (per merchant/company)
   */
  private getMetadataKey(
    code: string,
    tokenScope: 'global' | 'merchant',
    identifier?: string,
  ): string {
    if (tokenScope === 'global') {
      return `${code}-auth`;
    }
    return `${code}-auth-${identifier}`;
  }

  private createApi(baseUrl: string): AxiosInstance {
    return axios.create({ baseURL: baseUrl });
  }

  async execute(
    credentials: OpenDeliveryAuthCredentials,
    token?: string,
    expiresAt?: Date,
    force = false,
  ): Promise<OpenDeliveryTokenResult> {
    const {
      clientId,
      clientSecret,
      baseUrl,
      companyId,
      merchantId,
      code = 'opendelivery',
      tokenScope = 'merchant',
    } = credentials;

    // Validate required credentials
    if (!clientId || !clientSecret || !baseUrl) {
      this.logger.error(`[${code}] Missing required credentials`);
      return { token: '', expiresAt: new Date(), diff: false };
    }

    const identifier = merchantId || companyId;
    const metadataKey = this.getMetadataKey(code, tokenScope, identifier);
    const logPrefix =
      tokenScope === 'global' ? `[${code}]` : `[${code}:${identifier}]`;

    const now = new Date();
    now.setSeconds(now.getSeconds() + 5 * 60); // 5 minute buffer

    // Return existing token if still valid
    if (!force && token && expiresAt && expiresAt > now) {
      this.logger.log(`${logPrefix} Token expires at: ${expiresAt}`);
      return { token, expiresAt, diff: false };
    }

    // Query filter based on token scope
    const queryFilter =
      tokenScope === 'global' ? undefined : { company: companyId };

    // Check for valid token in storage
    const storages = await this.metadataRepository.find(
      metadataKey,
      this.METADATA_PROVIDER,
      queryFilter,
    );

    const hasTokenValid = storages.find((old) => {
      const storedExpiresAt = old.get('expiresAt');
      return storedExpiresAt && storedExpiresAt > now;
    });

    if (!force && hasTokenValid) {
      const meta = hasTokenValid.get('meta');
      const accessToken = meta.access_token;
      const storedExpiresAt = hasTokenValid.get('expiresAt') || now;

      this.logger.log(`${logPrefix} Token expires at: ${storedExpiresAt}`);
      return { token: accessToken, expiresAt: storedExpiresAt, diff: true };
    }

    // Clean up old tokens
    if (storages.length) {
      this.logger.log(`${logPrefix} Deleting old metadata: ${storages.length}`);
      await this.metadataRepository.delete(
        storages.map((old) => old.id.toString()),
      );
    }

    // Request new token
    try {
      const providerConfig = getProviderConfig(code);
      const api = this.createApi(baseUrl);

      const payload = {
        grant_type: providerConfig.grantType,
        client_id: clientId,
        client_secret: clientSecret,
      };

      this.logger.log(`${logPrefix} Authenticating with API: ${Routes.AUTH}`);

      const { data } = await api.post(Routes.AUTH, payload, {
        headers: { 'Content-Type': 'application/json' },
      });

      const newExpiresAt = new Date();
      newExpiresAt.setSeconds(newExpiresAt.getSeconds() + data.expires_in);

      this.logger.log(`${logPrefix} New token expires at: ${newExpiresAt}`);

      const tokenMetadata = Metadata.create({
        provider: this.METADATA_PROVIDER,
        code: metadataKey,
        expiresAt: newExpiresAt,
        meta: data,
        companyId:
          tokenScope === 'global' || !companyId
            ? null
            : new UniqueEntityID(companyId),
      });

      await this.metadataRepository.create(tokenMetadata);

      return { token: data.access_token, expiresAt: newExpiresAt, diff: true };
    } catch (error) {
      if (axios.isAxiosError(error)) {
        this.logger.error(
          `${logPrefix} Error authenticating: ${error.message}`,
        );
        this.logger.error(
          `${logPrefix} Error response: ${JSON.stringify(error.response?.data || {})}`,
        );
        this.logger.error(
          `${logPrefix} Error status: ${error.response?.status}`,
        );
      } else {
        this.logger.error(`${logPrefix} Error authenticating`);
        this.logger.error(error);
      }

      return { token: '', expiresAt: new Date(), diff: false };
    }
  }

  async getClientSecret(
    credentials?: OpenDeliveryAuthCredentials,
  ): Promise<string> {
    if (credentials?.clientSecret) {
      return credentials.clientSecret;
    }
    if (credentials?.code) {
      const secret = await this.configService.getClientSecret(credentials.code);
      return secret || '';
    }
    return '';
  }
}
