import { UniqueEntityID } from '@/core/entities/unique-entity-id';
import { MetadataRepository } from '@/domain/application/repositories';
import { Metadata } from '@/domain/enterprise/entities';
import { EnvService } from '@/infra/env/env.service';
import { Injectable, Logger } from '@nestjs/common';
import axios, { AxiosInstance } from 'axios';

import {
  METADATA_KEY_ORDERS,
  METADATA_KEY_INVENTORY,
  METADATA_KEY_TOKEN_ORDERS,
  METADATA_KEY_TOKEN_INVENTORY,
  METADATA_PROVIDER,
  Routes,
  BlingAccountType,
  BlingAuthClient,
  METADATA_KEY_INVOICE,
  METADATA_KEY_TOKEN_INVOICE,
} from '../dtos';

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

@Injectable()
export class BlingAuthService {
  private readonly METADATA_KEY_ORDERS = METADATA_KEY_ORDERS;
  private readonly METADATA_KEY_INVOICE = METADATA_KEY_INVOICE;
  private readonly METADATA_KEY_INVENTORY = METADATA_KEY_INVENTORY;
  private readonly METADATA_KEY_TOKEN_ORDERS = METADATA_KEY_TOKEN_ORDERS;
  private readonly METADATA_KEY_TOKEN_INVOICE = METADATA_KEY_TOKEN_INVOICE;
  private readonly METADATA_KEY_TOKEN_INVENTORY = METADATA_KEY_TOKEN_INVENTORY;
  private readonly METADATA_PROVIDER = METADATA_PROVIDER;
  private readonly logger = new Logger(BlingAuthService.name);
  private readonly api: AxiosInstance;

  constructor(
    private envService: EnvService,
    private metadataRepository: MetadataRepository,
  ) {
    this.api = axios.create({
      baseURL: this.envService.get('BLING_URL'),
    });
  }

  private getMetadataKeys(accountType: BlingAccountType) {
    switch (accountType) {
      case 'orders':
        return {
          authKey: this.METADATA_KEY_ORDERS,
          tokenKey: this.METADATA_KEY_TOKEN_ORDERS,
        };
      case 'invoice':
        return {
          authKey: this.METADATA_KEY_INVOICE,
          tokenKey: this.METADATA_KEY_TOKEN_INVOICE,
        };
      case 'inventory':
        return {
          authKey: this.METADATA_KEY_INVENTORY,
          tokenKey: this.METADATA_KEY_TOKEN_INVENTORY,
        };
    }
  }

  async execute(
    companyId: string,
    accountType: BlingAccountType,
    token?: string,
    expiresAt?: Date,
  ): Promise<{ token: string; expiresAt: Date; diff: boolean }> {
    const { authKey, tokenKey } = this.getMetadataKeys(accountType);
    const now = new Date();

    now.setSeconds(now.getSeconds() + 5);

    if (token && expiresAt && expiresAt > now) {
      this.logger.log(
        `Token expires at: ${expiresAt} for account type: ${accountType}`,
      );

      return { token, expiresAt, diff: false };
    }

    const storages = await this.metadataRepository.find(
      tokenKey,
      this.METADATA_PROVIDER,
      { company: companyId },
    );

    const hasTokenValid = storages.find((old) => {
      const oldExpiresAt = old.get('expiresAt');

      return oldExpiresAt && oldExpiresAt > now;
    });

    if (hasTokenValid) {
      const meta = hasTokenValid.get('meta') as AuthResponse;
      const accessToken = meta.access_token;
      const storageExpiresAt = hasTokenValid.get('expiresAt') || now;

      this.logger.log(`Token expires at: ${storageExpiresAt}`);

      return {
        token: accessToken,
        expiresAt: storageExpiresAt,
        diff: true,
      };
    }

    if (storages.length) {
      this.logger.log(
        `Deleting old metadata: ${storages.length}, ${storages.map((old) => old.id.toString())}`,
      );

      await this.metadataRepository.delete(
        storages.map((old) => old.id.toString()),
      );
    }

    const auth = await this.metadataRepository.find(
      authKey,
      this.METADATA_PROVIDER,
      { company: companyId },
    );

    if (!auth.length) {
      this.logger.log(`No auth found for companyId: ${companyId}`);

      return { token: '', expiresAt: new Date(), diff: false };
    }

    const meta = auth[0];

    const {
      clientId,
      clientSecret,
      refreshToken,
      code,
      expiresAt: metaExpiresAt,
      ...orthers
    } = meta.get('meta') as BlingAuthClient;

    const generateExpiresAt = new Date(metaExpiresAt || 0);

    if (!metaExpiresAt || generateExpiresAt < now) {
      this.logger.warn(
        `Refresh Token/Authorization Code expired for companyId: ${companyId}`,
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

      meta.update({
        meta: {
          ...orthers,
          clientId,
          clientSecret,
          refreshToken: data.refresh_token,
          expiresAt: refreshExpiresAt,
        },
      });

      const token = Metadata.create({
        provider: this.METADATA_PROVIDER,
        code: tokenKey,
        expiresAt: tokenExpiresAt,
        meta: data,
        companyId: new UniqueEntityID(companyId),
      });

      await this.metadataRepository.save(meta);

      await this.metadataRepository.create(token);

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

  // Métodos de conveniência para diferentes tipos de conta
  async getOrdersToken(companyId: string) {
    return this.execute(companyId, 'orders');
  }

  async getInvoiceToken(companyId: string) {
    return this.execute(companyId, 'invoice');
  }

  async getInventoryToken(companyId: string) {
    return this.execute(companyId, 'inventory');
  }
}
