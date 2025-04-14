import { EnvService } from '@/infra/env/env.service';
import { Injectable, Logger } from '@nestjs/common';
import axios from 'axios';

import { RouteKeys, Routes, RouteValues } from '../dtos';
import { BlingAuthService } from './auth.service';

@Injectable()
export class BlingService {
  private static API = axios.create({});

  private readonly logger = new Logger(BlingService.name);

  constructor(
    private envService: EnvService,
    private auth: BlingAuthService,
  ) {
    const url = this.envService.get('BLING_URL');

    BlingService.API.defaults.baseURL = url;
  }

  public get api() {
    return BlingService.API;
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

  getToken(companyId: string) {
    return this.auth.execute(companyId);
  }
}
