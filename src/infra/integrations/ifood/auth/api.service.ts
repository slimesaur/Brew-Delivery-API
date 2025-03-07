import { EnvService } from '@/infra/env/env.service';
import { Injectable, Logger } from '@nestjs/common';
import axios from 'axios';

import { IFoodAuthService } from './auth.service';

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
  [Routes.MERCHANT_STATUS]: { merchantId: string };
  [Routes.INTERRUPTIONS]: { merchantId: string; interruptionId: string };
  [Routes.INTERRUPTION_DELETE]: { merchantId: string; interruptionId: string };
  [Routes.ORDERS]: { orderId: string };
  [Routes.CONFIRM_ORDER]: { orderId: string };
  [Routes.START_ORDER]: { orderId: string };
  [Routes.READY_ORDER]: { orderId: string };
  [Routes.DISPATCH_ORDER]: { orderId: string };
  [Routes.LIST_CANCELLATIONS_ORDER]: { orderId: string };
  [Routes.CANCELLATION_ORDER]: { orderId: string };
  [Routes.ACCEPT_DISPUTE]: { disputeId: string };
  [Routes.REJECT_DISPUTE]: { disputeId: string };
  [Routes.ALTERNATIVE_DISPUTE]: { disputeId: string; alternativeId: string };
}

@Injectable()
export class IFoodService {
  private static TOKEN: string;
  private static EXPIRES_AT: Date;
  private static API = axios.create({});

  private readonly logger = new Logger(IFoodService.name);

  public readonly METADATA_PROVIDER = 'ifood';

  public ROUTES = Routes;

  constructor(
    private envService: EnvService,
    private auth: IFoodAuthService,
  ) {
    const url = this.envService.get('IFOOD_URL');

    IFoodService.API.defaults.baseURL = url;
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
