import { OpenDeliveryProviderConfig } from './types';

/**
 * Default Open Delivery configuration
 * Based on the official Abrasel Open Delivery specification
 */
export const opendeliveryConfig: OpenDeliveryProviderConfig = {
  code: 'opendelivery',
  name: 'Open Delivery',
  requiresRequestSignature: false,
  requiresWebhookSignature: true,
  credentialLevel: 'software',
  signatureAlgorithm: 'hmac-sha256',
  signatureHeader: 'X-App-Signature',
  merchantIdHeader: 'X-App-MerchantId',
  grantType: 'app_level_token',
  onboardingMerchantIdField: 'orderingAppMerchantId',
  onboardingMerchantIdType: 'string',
};
