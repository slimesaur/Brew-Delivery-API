import { MetadataRepository } from '@/domain/application/repositories';
import { Metadata } from '@/domain/enterprise/entities';
import { EnvService } from '@/infra/env/env.service';
import { Injectable, Logger } from '@nestjs/common';
import axios, { AxiosInstance } from 'axios';

import { Routes } from '../dtos';

@Injectable()
export class IFoodAuthService {
  private readonly METADATA_PROVIDER = 'ifood';
  private readonly logger = new Logger(IFoodAuthService.name);
  private readonly api: AxiosInstance;

  constructor(
    private envService: EnvService,
    private metadataRepository: MetadataRepository,
  ) {
    this.api = axios.create({
      baseURL: this.envService.get('IFOOD_URL'),
    });
  }

  private getCredentials(storeType: 'food' | 'grocery') {
    if (storeType === 'food') {
      return {
        clientId: this.envService.get('IFOOD_FOOD_CLIENT_ID'),
        clientSecret: this.envService.get('IFOOD_FOOD_CLIENT_SECRET'),
        webhookSecret: this.envService.get('IFOOD_FOOD_WEBHOOK_SECRET'),
      };
    } else {
      return {
        clientId: this.envService.get('IFOOD_GROCERY_CLIENT_ID'),
        clientSecret: this.envService.get('IFOOD_GROCERY_CLIENT_SECRET'),
        webhookSecret: this.envService.get('IFOOD_GROCERY_WEBHOOK_SECRET'),
      };
    }
  }

  private getMetadataKey(storeType: 'food' | 'grocery') {
    return `ifood-auth-${storeType}`;
  }

  async execute(
    token?: string,
    expiresAt?: Date,
    force = false,
    storeType: 'food' | 'grocery' = 'food',
  ): Promise<{ token: string; expiresAt: Date; diff: boolean }> {
    const now = new Date();

    now.setSeconds(now.getSeconds() + 5 * 60);

    if (!force && token && expiresAt && expiresAt > now) {
      this.logger.log(`Token expires at: ${expiresAt}`);

      return { token, expiresAt, diff: false };
    }

    const metadataKey = this.getMetadataKey(storeType);
    const storages = await this.metadataRepository.find(
      metadataKey,
      this.METADATA_PROVIDER,
    );

    const hasTokenValid = storages.find((old) => {
      const expiresAt = old.get('expiresAt');

      return expiresAt && expiresAt > now;
    });

    if (!force && hasTokenValid) {
      const meta = hasTokenValid.get('meta');
      const accessToken = meta.accessToken;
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

    try {
      const credentials = this.getCredentials(storeType);
      const payload = {
        grantType: 'client_credentials',
        clientId: credentials.clientId,
        clientSecret: credentials.clientSecret,
      };

      this.logger.log(`Authenticating with iFood API: ${Routes.AUTH}`);

      const { data } = await this.api.post(Routes.AUTH, payload, {
        headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      });

      const expiresAt = new Date();

      expiresAt.setSeconds(expiresAt.getSeconds() + data.expiresIn);

      this.logger.log(`Creating new token to expires at: ${expiresAt}`);

      const token = Metadata.create({
        provider: this.METADATA_PROVIDER,
        code: metadataKey,
        expiresAt,
        meta: data,
        companyId: null,
      });

      await this.metadataRepository.create(token);

      return { token: data.accessToken, expiresAt, diff: true };
    } catch (error) {
      if (axios.isAxiosError(error)) {
        this.logger.error(
          `Error authenticating with iFood API: ${error.message}`,
        );
        this.logger.error(
          `Error authenticating with iFood API: ${JSON.stringify(error.response?.data || {})}`,
        );
        this.logger.error(
          `Error authenticating with iFood API: ${error.response?.status}`,
        );
      } else {
        this.logger.error(`Error authenticating with iFood API`);

        this.logger.error(error);
      }

      return { token: '', expiresAt: new Date(), diff: false };
    }
  }
}
