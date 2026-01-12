/**
 * OpenDelivery API Response Types
 */

/**
 * Token Request - App Level Token mode
 */
export interface ITokenRequest {
  grant_type: 'app_level_token';
  client_id: string;
  client_secret: string;
}

/**
 * Token Response - App Level Token mode
 */
export interface ITokenResponse {
  access_token: string;
  token_type: string;
  expires_in: number;
}

/**
 * Token Response - Shop Level Authorization Code mode
 */
export interface ITokenResponseWithRefresh extends ITokenResponse {
  refresh_token: string;
}

/**
 * Authorization URL Response
 */
export interface IAuthorizationUrlResponse {
  merchantAuthorizationUrl: string;
}

/**
 * Merchant Info Response
 */
export interface IMerchantInfoResponse {
  stores: IMerchantStore[];
  pagination: {
    total: number;
    page: number;
    pageSize: number;
  };
}

/**
 * Merchant Store in Authorization Response
 */
export interface IMerchantStore {
  keetaMerchantId: string;
  storeName: string;
  storeAddress?: string;
}

/**
 * Merchant Onboarding Request
 */
export interface IMerchantOnboardingRequest {
  keetaMerchantId: string;
  merchantId: string;
  merchantName?: string;
  webhooks?: {
    orderWebhook?: string;
    authorizationWebhook?: string;
  };
  getMerchantURL?: {
    baseURL: string;
    apiKey?: string;
  };
}

/**
 * Merchant Status Response
 */
export interface IMerchantStatusResponse {
  status: 'AVAILABLE' | 'UNAVAILABLE';
  sourceAppId?: string;
  services?: IServiceHours[];
}

/**
 * Service Hours
 */
export interface IServiceHours {
  serviceId: string;
  serviceName: string;
  serviceHours: ITimePeriod[];
}

/**
 * Time Period
 */
export interface ITimePeriod {
  dayOfWeek?: string[];
  date?: string;
  timePeriods: {
    startTime: string;
    endTime: string;
  };
}

/**
 * Generic API Error Response
 */
export interface IApiError {
  code: string;
  message: string;
  details?: Record<string, unknown>;
}
