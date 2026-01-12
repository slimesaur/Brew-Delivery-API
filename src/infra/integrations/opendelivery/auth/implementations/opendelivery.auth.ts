import { UniqueEntityID } from '@/core/entities/unique-entity-id';
import { MetadataRepository } from '@/domain/application/repositories';
import { Metadata } from '@/domain/enterprise/entities';
import { Injectable, Logger } from '@nestjs/common';
import axios, { AxiosInstance } from 'axios';

import { getProviderConfig } from '../../configs';
import { Routes } from '../../dtos';
import {
  IOpenDeliveryAuth,
  OpenDeliveryAuthCredentials,
  OpenDeliveryTokenResult,
} from './types';

/**
 * OpenDelivery Authentication Implementation (Multi-Tenant)
 *
 * Token storage: Per company (uses companyId in metadata)
 * Credentials: Must come from Integration entity (per-company)
 */
@Injectable()
export class OpenDeliveryAuth implements IOpenDeliveryAuth {
  private readonly METADATA_PROVIDER = 'opendelivery';
  private readonly METADATA_CODE = 'opendelivery-auth';
  private readonly logger = new Logger(OpenDeliveryAuth.name);

  constructor(private metadataRepository: MetadataRepository) {}

  private getMetadataKey(companyId: string): string {
    return `${this.METADATA_CODE}-${companyId}`;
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
    const { clientId, clientSecret, baseUrl, companyId } = credentials;

    // Validate required credentials
    if (!clientId || !clientSecret || !baseUrl || !companyId) {
      this.logger.error(
        'OpenDelivery requires all credentials (clientId, clientSecret, baseUrl, companyId)',
      );
      return { token: '', expiresAt: new Date(), diff: false };
    }

    const now = new Date();
    now.setSeconds(now.getSeconds() + 5 * 60); // 5 minute buffer

    // Return existing token if still valid
    if (!force && token && expiresAt && expiresAt > now) {
      this.logger.log(`[Company: ${companyId}] Token expires at: ${expiresAt}`);
      return { token, expiresAt, diff: false };
    }

    const metadataKey = this.getMetadataKey(companyId);

    // Check for valid token in storage (filtered by company)
    const storages = await this.metadataRepository.find(
      metadataKey,
      this.METADATA_PROVIDER,
      { company: companyId },
    );

    const hasTokenValid = storages.find((old) => {
      const storedExpiresAt = old.get('expiresAt');
      return storedExpiresAt && storedExpiresAt > now;
    });

    if (!force && hasTokenValid) {
      const meta = hasTokenValid.get('meta');
      const accessToken = meta.access_token;
      const storedExpiresAt = hasTokenValid.get('expiresAt') || now;

      this.logger.log(
        `[Company: ${companyId}] Token expires at: ${storedExpiresAt}`,
      );

      return {
        token: accessToken,
        expiresAt: storedExpiresAt,
        diff: true,
      };
    }

    // Clean up old tokens for this company
    if (storages.length) {
      this.logger.log(
        `[Company: ${companyId}] Deleting old metadata: ${storages.length}`,
      );
      await this.metadataRepository.delete(
        storages.map((old) => old.id.toString()),
      );
    }

    // Request new token
    try {
      const providerConfig = getProviderConfig('opendelivery');
      const api = this.createApi(baseUrl);

      const payload = {
        grant_type: providerConfig.grantType,
        client_id: clientId,
        client_secret: clientSecret,
      };

      this.logger.log(
        `[Company: ${companyId}] Authenticating with OpenDelivery API: ${Routes.AUTH}`,
      );

      const { data } = await api.post(Routes.AUTH, payload, {
        headers: { 'Content-Type': 'application/json' },
      });

      const newExpiresAt = new Date();
      newExpiresAt.setSeconds(newExpiresAt.getSeconds() + data.expires_in);

      this.logger.log(
        `[Company: ${companyId}] Creating new token expires at: ${newExpiresAt}`,
      );

      const tokenMetadata = Metadata.create({
        provider: this.METADATA_PROVIDER,
        code: metadataKey,
        expiresAt: newExpiresAt,
        meta: data,
        companyId: new UniqueEntityID(companyId),
      });

      await this.metadataRepository.create(tokenMetadata);

      return { token: data.access_token, expiresAt: newExpiresAt, diff: true };
    } catch (error) {
      if (axios.isAxiosError(error)) {
        this.logger.error(
          `[Company: ${companyId}] Error authenticating: ${error.message}`,
        );
        this.logger.error(
          `[Company: ${companyId}] Error response: ${JSON.stringify(error.response?.data || {})}`,
        );
        this.logger.error(
          `[Company: ${companyId}] Error status: ${error.response?.status}`,
        );
      } else {
        this.logger.error(
          `[Company: ${companyId}] Error authenticating with OpenDelivery API`,
        );
        this.logger.error(error);
      }

      return { token: '', expiresAt: new Date(), diff: false };
    }
  }

  async getClientSecret(
    credentials?: OpenDeliveryAuthCredentials,
  ): Promise<string> {
    return credentials?.clientSecret || '';
  }
}
