import { AppError } from '@/core/errors/app-error';
import { MetadataRepository } from '@/domain/application/repositories';
import { EnvService } from '@/infra/env/env.service';
import { Injectable, Logger } from '@nestjs/common';
import axios, { InternalAxiosRequestConfig } from 'axios';

import { RouteKeys, Routes, RouteValues } from '../dtos';
import { IFoodAuthService } from './auth.service';

@Injectable()
export class IFoodService {
  private static TOKENS: Map<string, string> = new Map();
  private static EXPIRES_AT: Map<string, Date> = new Map();
  private static API = axios.create({});

  private readonly logger = new Logger(IFoodService.name);
  private readonly METADATA_KEY = 'ifood-integration';
  private readonly METADATA_PROVIDER = 'ifood';

  constructor(
    private envService: EnvService,
    private auth: IFoodAuthService,
    private metadataRepository: MetadataRepository,
  ) {
    const url = this.envService.get('IFOOD_URL');

    IFoodService.API.defaults.baseURL = url;
    IFoodService.API.defaults.headers['common']['Content-Type'] =
      'application/json';
  }

  private async getStoreType(companyId?: string): Promise<'food' | 'grocery'> {
    if (!companyId) return 'food';

    const metadatas = await this.metadataRepository.find(
      this.METADATA_KEY,
      this.METADATA_PROVIDER,
      { company: companyId },
    );

    if (!metadatas?.length) return 'food';

    const [metadata] = metadatas;
    return metadata.get('meta').storeType || 'food';
  }

  private getTokenKey(storeType: 'food' | 'grocery'): string {
    return `ifood-${storeType}`;
  }

  private async setupRequestInterceptor(
    storeType: 'food' | 'grocery',
    config: InternalAxiosRequestConfig,
  ) {
    const tokenKey = this.getTokenKey(storeType);
    const currentToken = IFoodService.TOKENS.get(tokenKey);
    const currentExpiresAt = IFoodService.EXPIRES_AT.get(tokenKey);

    const { token, expiresAt, diff } = await this.auth.execute(
      currentToken,
      currentExpiresAt,
      false,
      storeType,
    );

    IFoodService.TOKENS.set(tokenKey, token);
    IFoodService.EXPIRES_AT.set(tokenKey, expiresAt);

    if (diff) {
      this.logger.log(`Update ${storeType} token to expires at: ${expiresAt}`);
    }

    config.headers.Authorization = `Bearer ${token}`;

    return config;
  }

  public api(storeType: 'food' | 'grocery' = 'food') {
    const api = axios.create({
      baseURL: this.envService.get('IFOOD_URL'),
      headers: {
        'Content-Type': 'application/json',
      },
    });

    api.interceptors.request.use(async (config) => {
      return this.setupRequestInterceptor(storeType, config);
    });

    return api;
  }

  public async getApiForCompany(companyId?: string) {
    const storeType = await this.getStoreType(companyId);

    return this.api(storeType);
  }

  private mountUri<T extends RouteKeys>(
    uri: T,
    values: RouteValues[T],
  ): string {
    let parsed = Routes[uri];

    Object.keys(values).forEach((key) => {
      parsed = parsed.replace(`\$${key}`, String(values[key]));
    });

    this.logger.log(`Generate ${parsed}`);
    return parsed;
  }

  getPath<T extends keyof RouteValues>(
    route: T,
    values: RouteValues[T],
  ): string {
    return this.mountUri(route, values);
  }

  public async forceToken(
    storeType: 'food' | 'grocery' = 'food',
  ): Promise<boolean> {
    const token = await this.auth.execute(
      undefined,
      undefined,
      true,
      storeType,
    );

    return Boolean(token.token);
  }

  public tryError(uri: string, error: any): AppError | null {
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

    return null;
  }
}
