/**
 * Configuration for an Open Delivery provider (Keeta, 99, etc.)
 * These are static configurations that define provider behavior
 */
export interface OpenDeliveryProviderConfig {
  /** Provider code identifier (e.g., 'keeta', 'opendelivery', '99') */
  code: string;

  /** Display name for the provider */
  name: string;

  /** Whether all API requests must include a signature header */
  requiresRequestSignature: boolean;

  /** Whether webhook payloads must have valid signatures */
  requiresWebhookSignature: boolean;

  /** Level at which credentials are issued: 'software' (same for all merchants) or 'merchant' (per merchant) */
  credentialLevel: 'software' | 'merchant';

  /** Signature algorithm used */
  signatureAlgorithm: 'hmac-sha256';

  /** Format of the signature output: 'base64' (default) or 'hex' */
  signatureFormat?: 'base64' | 'hex';

  /** Header name for the request signature */
  signatureHeader: string;

  /** Header name for merchant ID in webhooks (optional) */
  merchantIdHeader?: string;

  /** OAuth grant type for authentication */
  grantType: string;

  /** Body parameter name for merchant ID in /v1/merchantOnboarding (e.g., 'keetaMerchantId', 'orderingAppMerchantId') */
  onboardingMerchantIdField: string;
  /** Body parameter type for merchant ID in /v1/merchantOnboarding (e.g., 'number', 'string') */
  onboardingMerchantIdType: 'number' | 'string';
  /** Whether to include merchantId in onboarding body (default: true). If false, only query param is used */
  onboardingMerchantIdInBody?: boolean;

  /** Custom routes per provider (overrides default routes) */
  routes?: {
    MERCHANT_UPDATE?: string;
    MERCHANT_STATUS?: string;
    EVENTS_ACKNOWLEDGMENT?: string;
  };

  /** Token scope: 'global' (single token for all) or 'merchant' (token per company/merchant) */
  tokenScope?: 'global' | 'merchant';

  /** Template for generating client_id. Supports ${clientId} and ${merchantId} placeholders */
  clientIdTemplate?: string;
}

/**
 * Global configuration stored in Metadata table
 * These are runtime configurations that can be changed without code deployment
 */
export interface OpenDeliveryGlobalConfig {
  /** Base URL for the Open Delivery API */
  baseUrl: string;

  /** OAuth client ID */
  clientId: string;

  /** OAuth client secret (used for auth and signature generation) */
  clientSecret: string;

  /** Application ID (optional, used in some webhook headers) */
  appId?: string;
}

/**
 * Complete credentials for making API calls
 * Combines global config with provider-specific settings
 */
export interface OpenDeliveryCredentials {
  clientId: string;
  clientSecret: string;
  baseUrl: string;
  code: string;
  appId?: string;
}
