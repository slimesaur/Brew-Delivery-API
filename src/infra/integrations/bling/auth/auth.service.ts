import { MetadataRepository } from '@/domain/application/repositories';
import { Metadata } from '@/domain/enterprise/entities';
import { EnvService } from '@/infra/env/env.service';
import { Injectable, Logger } from '@nestjs/common';
import axios, { AxiosInstance } from 'axios';

import {
  METADATA_KEY,
  METADATA_KEY_TOKEN,
  METADATA_PROVIDER,
  Routes,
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

interface AuthClient {
  clientId: string;
  clientSecret: string;
  refreshToken?: string;
  code?: string;
}

@Injectable()
export class BlingAuthService {
  private readonly METADATA_KEY = METADATA_KEY;
  private readonly METADATA_KEY_TOKEN = METADATA_KEY_TOKEN;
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

  async execute(
    companyId: string,
    token?: string,
    expiresAt?: Date,
  ): Promise<{ token: string; expiresAt: Date; diff: boolean }> {
    const now = new Date();

    now.setSeconds(now.getSeconds() + 5 * 60);

    if (token && expiresAt && expiresAt > now) {
      this.logger.log(`Token expires at: ${expiresAt}`);

      return { token, expiresAt, diff: false };
    }

    const storages = await this.metadataRepository.find(
      this.METADATA_KEY_TOKEN,
      this.METADATA_PROVIDER,
      { company: companyId },
    );

    const hasTokenValid = storages.find((old) => {
      const expiresAt = old.get('expiresAt');

      return expiresAt && expiresAt > now;
    });

    if (hasTokenValid) {
      const meta = hasTokenValid.get('meta') as AuthResponse;
      const accessToken = meta.access_token;
      const expiresAt = hasTokenValid.get('expiresAt') || now;

      this.logger.log(`Token expires at: ${expiresAt}`);

      return {
        token: accessToken,
        expiresAt: expiresAt,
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
      this.METADATA_KEY,
      this.METADATA_PROVIDER,
      { company: companyId },
    );

    if (!auth.length) {
      this.logger.log(`No auth found for companyId: ${companyId}`);

      return { token: '', expiresAt: new Date(), diff: false };
    }

    const meta = auth[0];

    const generateExpiresAt = meta.get('expiresAt');

    if (!generateExpiresAt || generateExpiresAt < now) {
      this.logger.warn(
        `Refresh Token/Authorization Code expired for companyId: ${companyId}`,
      );
      return { token: '', expiresAt: new Date(), diff: false };
    }

    const { clientId, clientSecret, refreshToken, code } = meta.get(
      'meta',
    ) as AuthClient;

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

      const expiresAt = new Date();
      const refreshExpiresAt = new Date();

      expiresAt.setSeconds(expiresAt.getSeconds() + data.expires_in);
      refreshExpiresAt.setDate(refreshExpiresAt.getDate() + 30);

      this.logger.log(`Creating new token to expires at: ${expiresAt}`);

      meta.update({
        expiresAt: refreshExpiresAt,
        meta: {
          clientId,
          clientSecret,
          refreshToken: data.refresh_token,
        },
      });

      const token = Metadata.create({
        provider: this.METADATA_PROVIDER,
        code: this.METADATA_KEY_TOKEN,
        expiresAt,
        meta: data,
        companyId: null,
      });

      await this.metadataRepository.save(meta);

      await this.metadataRepository.create(token);

      return { token: data.access_token, expiresAt, diff: true };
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
}
