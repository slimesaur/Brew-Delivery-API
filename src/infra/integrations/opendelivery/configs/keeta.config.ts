import { OpenDeliveryProviderConfig } from './types';

/**
 * Keeta-specific Open Delivery configuration
 * Based on Open Delivery v1.5.0 with Keeta customizations
 *
 * Key differences from standard Open Delivery:
 * - Credentials are at software level (same for all merchants)
 * - All requests MUST include X-App-Signature header
 * - Webhooks include X-App-MerchantId to identify the merchant
 * - Uses 'app_level_token' grant type for authentication
 */
export const keetaConfig: OpenDeliveryProviderConfig = {
  code: 'keeta',
  name: 'Keeta',
  requiresRequestSignature: true,
  requiresWebhookSignature: true,
  credentialLevel: 'software',
  signatureAlgorithm: 'hmac-sha256',
  signatureHeader: 'X-App-Signature',
  merchantIdHeader: 'X-App-MerchantId',
  grantType: 'app_level_token',
  onboardingMerchantIdField: 'keetaMerchantId',
  onboardingMerchantIdType: 'number',
  tokenScope: 'global',
  routes: {
    MERCHANT_UPDATE: '/v1/merchantUpdate/$merchantId',
  },
};
