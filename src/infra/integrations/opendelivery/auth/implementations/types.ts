/**
 * Result of an authentication operation
 */
export interface OpenDeliveryTokenResult {
  token: string;
  expiresAt: Date;
  diff: boolean; // true if token was refreshed from storage or API
}

/**
 * Credentials for authentication
 *
 * Token scope determines storage strategy:
 * - 'global': Single token shared across all companies (keeta)
 * - 'merchant': Token per merchant/company (99, opendelivery)
 */
export interface OpenDeliveryAuthCredentials {
  clientId?: string;
  clientSecret?: string;
  baseUrl?: string;
  companyId?: string;
  merchantId?: string;
  code?: string;
  tokenScope?: 'global' | 'merchant';
}

/**
 * Interface for provider-specific auth implementations
 */
export interface IOpenDeliveryAuth {
  /**
   * Execute authentication flow
   *
   * @param credentials - Provider credentials
   * @param token - Current token if available (from cache)
   * @param expiresAt - Token expiration date if available
   * @param force - Force refresh even if token is valid
   */
  execute(
    credentials: OpenDeliveryAuthCredentials,
    token?: string,
    expiresAt?: Date,
    force?: boolean,
  ): Promise<OpenDeliveryTokenResult>;

  /**
   * Get the client secret for signature generation
   */
  getClientSecret(credentials?: OpenDeliveryAuthCredentials): Promise<string>;
}
