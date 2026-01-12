import { UniqueEntityID } from '@/core/entities/unique-entity-id';
import {
  IntegrationRepository,
  MetadataRepository,
} from '@/domain/application/repositories';
import { Metadata } from '@/domain/enterprise/entities';
import { EnvService } from '@/infra/env/env.service';
import { Injectable, Logger } from '@nestjs/common';
import axios, { AxiosInstance } from 'axios';

import { METADATA_KEY_TOKEN, METADATA_PROVIDER, Routes } from '../dtos';

interface AuthRequest {
  grant_type: 'authorization_code' | 'refresh_token';
  code?: string;
  refresh_token?: string;
}

interface AuthResponse {
  access_token: string;
  expires_in: number;
  token_type: string;
  scope: string;
  refresh_token: string;
}

interface TokenMetadata extends AuthResponse {
  integrationId: string;
}

interface IntegrationCredentials {
  clientId: string;
  clientSecret: string;
  refreshToken?: string;
  code?: string;
  expiresAt?: Date;
  modules?: string[];
  [key: string]: any;
}

@Injectable()
export class BlingAuthService {
  private readonly logger = new Logger(BlingAuthService.name);
  private readonly api: AxiosInstance;

  constructor(
    private envService: EnvService,
    private metadataRepository: MetadataRepository,
    private integrationRepository: IntegrationRepository,
  ) {
    this.api = axios.create({
      baseURL: this.envService.get('BLING_URL'),
    });
  }

  async execute(
    integrationId: string,
    token?: string,
    expiresAt?: Date,
  ): Promise<{ token: string; expiresAt: Date; diff: boolean }> {
    const now = new Date();
    now.setSeconds(now.getSeconds() + 5);

    // If we have a valid token passed in, return it
    if (token && expiresAt && expiresAt > now) {
      this.logger.log(
        `Token expires at: ${expiresAt} for integration: ${integrationId}`,
      );
      return { token, expiresAt, diff: false };
    }

    // Get the integration to find company and credentials
    const integration =
      await this.integrationRepository.findById(integrationId);

    if (!integration) {
      this.logger.warn(`Integration not found: ${integrationId}`);
      return { token: '', expiresAt: new Date(), diff: false };
    }

    const companyId = integration.get('companyId').toString();

    // Look for existing valid token in metadata
    const storages = await this.metadataRepository.find(
      METADATA_KEY_TOKEN,
      METADATA_PROVIDER,
      { company: companyId },
    );

    // Find a valid token for this specific integration
    const hasTokenValid = storages.find((old) => {
      const oldExpiresAt = old.get('expiresAt');
      const meta = old.get('meta') as TokenMetadata;

      return (
        meta.integrationId === integrationId &&
        oldExpiresAt &&
        oldExpiresAt > now
      );
    });

    if (hasTokenValid) {
      const meta = hasTokenValid.get('meta') as TokenMetadata;
      const accessToken = meta.access_token;
      const storageExpiresAt = hasTokenValid.get('expiresAt') || now;

      this.logger.log(`Token expires at: ${storageExpiresAt}`);

      return {
        token: accessToken,
        expiresAt: storageExpiresAt,
        diff: true,
      };
    }

    // Delete expired tokens for this integration
    const expiredTokens = storages.filter((old) => {
      const meta = old.get('meta') as TokenMetadata;
      return meta.integrationId === integrationId;
    });

    if (expiredTokens.length) {
      this.logger.log(
        `Deleting old metadata: ${expiredTokens.length}, ${expiredTokens.map((old) => old.id.toString())}`,
      );

      await this.metadataRepository.delete(
        expiredTokens.map((old) => old.id.toString()),
      );
    }

    // Get credentials from Integration
    const credentials = integration.credentials<IntegrationCredentials>();
    const {
      clientId,
      clientSecret,
      refreshToken,
      code,
      expiresAt: credExpiresAt,
      ...others
    } = credentials;

    if (!clientId || !clientSecret) {
      this.logger.warn(
        `Missing clientId or clientSecret for integration: ${integrationId}`,
      );
      return { token: '', expiresAt: new Date(), diff: false };
    }

    // Check if refresh token or code is still valid
    const generateExpiresAt = new Date(credExpiresAt || 0);

    if (!credExpiresAt || generateExpiresAt < now) {
      this.logger.warn(
        `Refresh Token/Authorization Code expired for integration: ${integrationId}`,
      );
      return { token: '', expiresAt: new Date(), diff: false };
    }

    try {
      let payload: AuthRequest;

      if (code) {
        payload = {
          grant_type: 'authorization_code',
          code,
        };
      } else {
        payload = {
          grant_type: 'refresh_token',
          refresh_token: refreshToken,
        };
      }

      const authorization = Buffer.from(`${clientId}:${clientSecret}`).toString(
        'base64',
      );

      this.logger.log(`Authenticating with bling API: ${Routes.AUTH_TOKEN}`);

      const { data } = await this.api.post<AuthResponse>(
        Routes.AUTH_TOKEN,
        payload,
        {
          headers: {
            'Content-Type': 'application/x-www-form-urlencoded',
            Authorization: `Basic ${authorization}`,
          },
        },
      );

      const tokenExpiresAt = new Date();
      const refreshExpiresAt = new Date();

      tokenExpiresAt.setSeconds(tokenExpiresAt.getSeconds() + data.expires_in);
      refreshExpiresAt.setDate(refreshExpiresAt.getDate() + 30);

      this.logger.log(`Creating new token to expires at: ${tokenExpiresAt}`);

      // Update integration with new refresh token (remove code after first use)
      integration.updateCredentials({
        ...others,
        clientId,
        clientSecret,
        refreshToken: data.refresh_token,
        code: undefined, // Clear code after first use
        expiresAt: refreshExpiresAt,
      });

      await this.integrationRepository.save(integration);

      // Create token metadata with integrationId
      const tokenMetadata = Metadata.create({
        provider: METADATA_PROVIDER,
        code: METADATA_KEY_TOKEN,
        expiresAt: tokenExpiresAt,
        meta: {
          ...data,
          integrationId,
        },
        companyId: new UniqueEntityID(companyId),
      });

      await this.metadataRepository.create(tokenMetadata);

      return {
        token: data.access_token,
        expiresAt: tokenExpiresAt,
        diff: true,
      };
    } catch (error) {
      if (axios.isAxiosError(error)) {
        this.logger.error(
          `Error authenticating with bling API: ${error.message}`,
        );
        this.logger.error(
          `Error authenticating with bling API: ${JSON.stringify(error.response?.data || {})}`,
        );
        this.logger.error(
          `Error authenticating with bling API: ${error.response?.status}`,
        );
      } else {
        this.logger.error(`Error authenticating with bling API`);
        this.logger.error(error);
      }

      return { token: '', expiresAt: new Date(), diff: false };
    }
  }

  /**
   * Get token for a specific integration
   */
  async getToken(
    integrationId: string,
  ): Promise<{ token: string; expiresAt: Date; diff: boolean }> {
    return this.execute(integrationId);
  }
}
