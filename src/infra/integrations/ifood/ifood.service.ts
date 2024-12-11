import { EnvService } from '@/infra/env/env.service';
import { Injectable, Logger } from '@nestjs/common';
import axios from 'axios';

import { IfoodAuthService } from './services';

export enum Routes {
  AUTH = '/authentication/v1.0/oauth/token',
  MERCHANT_STATUS = '/merchant/v1.0/merchants/$merchantId/status',
  INTERRUPTIONS = '/merchant/v1.0/merchants/$merchantId/interruptions',
  INTERRUPTION_DELETE = '/merchant/v1.0/merchants/$merchantId/interruptions/$interruptionId',
  ORDERS = '/order/v1.0/orders/$orderId',
  CONFIRM_ORDER = '/order/v1.0/orders/$orderId/confirm',
  START_ORDER = '/order/v1.0/orders/$orderId/startPreparation',
  READY_ORDER = '/order/v1.0/orders/$orderId/readyToPickup',
  DISPATCH_ORDER = '/order/v1.0/orders/$orderId/dispatch',
  LIST_CANCELLATIONS_ORDER = '/order/v1.0/orders/$orderId/cancellationReasons',
  CANCELLATION_ORDER = '/order/v1.0/orders/$orderId/requestCancellation',
  ACCEPT_DISPUTE = '/order/v1.0/disputes/$disputeId/accept',
  REJECT_DISPUTE = '/order/v1.0/disputes/$disputeId/reject',
  ALTERNATIVE_DISPUTE = '/order/v1.0/disputes/$disputeId/alternatives/$alternativeId',
}

interface RouteValues {
  [Routes.AUTH]: {};
  [Routes.MERCHANT_STATUS]: { merchantId: string };
}

@Injectable()
export class IfoodService {
  private static TOKEN: string;
  private static EXPIRES_AT: Date;
  private static API = axios.create({});

  private readonly logger = new Logger(IfoodService.name);

  public readonly METADATA_PROVIDER = 'ifood';

  public ROUTES = Routes;

  constructor(
    private envService: EnvService,
    private auth: IfoodAuthService,
  ) {
    const url = this.envService.get('IFOOD_URL');

    IfoodService.API.defaults.baseURL = url;
    IfoodService.API.interceptors.request.use(async (config) => {
      const { token, expiresAt, diff } = await this.auth.execute(
        IfoodService.TOKEN,
        IfoodService.EXPIRES_AT,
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
    return IfoodService.API;
  }

  private mountUri<T extends keyof RouteValues>(
    uri: T,
    values: RouteValues[T],
  ): string {
    let parsed = uri as string;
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

  private get token() {
    return IfoodService.TOKEN;
  }

  private set token(token: string) {
    IfoodService.TOKEN = token;
    IfoodService.API.defaults.headers.common.Authorization = `Bearer ${token}`;
  }

  private get expiresAt() {
    return IfoodService.EXPIRES_AT;
  }

  private set expiresAt(expiresAt: Date) {
    IfoodService.EXPIRES_AT = expiresAt;
  }
}
