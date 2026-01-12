import { Company } from '@/domain/enterprise/entities';

export interface AuthParams {
  provider: string;
  company?: Company;
  integrationId?: string;
}

export interface Credentials extends AuthParams {
  credentials: Record<string, string>;
  integrationId?: string;
  integrationName?: string;
}
export interface AuthResponse {
  success: boolean;
  metadata?: any;
}
export interface WebhookRequest extends AuthParams {
  queryParams?: Record<string, string>;
}

export interface WebhookResponse {
  success: boolean;
  redirect?: string;
}

export interface ProviderConfiguration {
  provider: string;
  isConnected: boolean;
  configuration: Record<string, any>;
  connectionStatus?: string;
}

export interface IntegrationRequest extends AuthParams {
  action: string;
  params?: Record<string, any>;
}

export interface IntegrationResponse {
  success: boolean;
  data?: any;
  error?: string;
}

export abstract class AuthIntegration {
  getNames(): string[] {
    return [];
  }
  abstract name: string;
  abstract configureCredentials(data: Credentials): Promise<boolean>;
  abstract generateAuthorizationUrl(data: AuthParams): Promise<string | null>;
  abstract isAuthenticated(data: AuthParams): Promise<boolean>;
  abstract authenticate(data: AuthParams): Promise<AuthResponse>;
  abstract callback(data: WebhookRequest): Promise<WebhookResponse>;
  abstract getProviderConfigurations(
    data: AuthParams,
  ): Promise<ProviderConfiguration>;
  abstract request(data: IntegrationRequest): Promise<IntegrationResponse>;
}
