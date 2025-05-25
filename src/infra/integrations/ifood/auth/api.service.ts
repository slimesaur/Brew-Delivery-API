import { AppError } from '@/core/errors/app-error';
import { EnvService } from '@/infra/env/env.service';
import { Injectable, Logger } from '@nestjs/common';
import axios from 'axios';

import { RouteKeys, Routes, RouteValues } from '../dtos';
import { IFoodAuthService } from './auth.service';

@Injectable()
export class IFoodService {
  private static TOKEN: string;
  private static EXPIRES_AT: Date;
  private static API = axios.create({});

  private readonly logger = new Logger(IFoodService.name);

  public readonly METADATA_PROVIDER = 'ifood';

  constructor(
    private envService: EnvService,
    private auth: IFoodAuthService,
  ) {
    const url = this.envService.get('IFOOD_URL');

    IFoodService.API.defaults.baseURL = url;
    IFoodService.API.defaults.headers['common']['Content-Type'] =
      'application/json';
    IFoodService.API.interceptors.request.use(async (config) => {
      const { token, expiresAt, diff } = await this.auth.execute(
        IFoodService.TOKEN,
        IFoodService.EXPIRES_AT,
      );

      this.token = token;
      this.expiresAt = expiresAt;

      if (diff) {
        this.logger.log('Update token to expires at: ' + this.expiresAt);
        config.headers.Authorization = `Bearer ${token}`;
      }

      return config;
    });
  }

  public get api() {
    return IFoodService.API;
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

  public async forceToken(): Promise<boolean> {
    const token = await this.auth.execute(undefined, undefined, true);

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

  private get token() {
    return IFoodService.TOKEN;
  }

  private set token(token: string) {
    IFoodService.TOKEN = token;
    IFoodService.API.defaults.headers.common.Authorization = `Bearer ${token}`;
  }

  private get expiresAt() {
    return IFoodService.EXPIRES_AT;
  }

  private set expiresAt(expiresAt: Date) {
    IFoodService.EXPIRES_AT = expiresAt;
  }
}
