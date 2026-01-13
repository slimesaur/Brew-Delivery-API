import { OpenDeliveryProviderConfig } from './types';

/**
 * 99 (DiDi Food) Open Delivery configuration
 * Based on Open Delivery v1.5.0 with 99 customizations
 *
 * Key differences from standard Open Delivery:
 * - Credentials are at software level (same for all merchants)
 * - All requests MUST include X-App-Signature header
 * - Webhooks include X-App-MerchantId to identify the merchant
 * - Uses 'app_level_token' grant type for authentication
 * - merchantId sent as query param only (not in body) for onboarding
 * - merchantStatus uses query param for merchantId
 */
export const ninetyNineConfig: OpenDeliveryProviderConfig = {
  code: '99',
  name: '99 (DiDi Food)',
  requiresRequestSignature: false,
  requiresWebhookSignature: true,
  credentialLevel: 'software',
  signatureAlgorithm: 'hmac-sha256',
  signatureFormat: 'hex',
  signatureHeader: 'X-App-Signature',
  merchantIdHeader: 'X-App-MerchantId',
  grantType: 'app_level_token',
  onboardingMerchantIdField: 'merchantId',
  onboardingMerchantIdType: 'string',
  onboardingMerchantIdInBody: false,
  tokenScope: 'merchant',
  clientIdTemplate: '${clientId}_${merchantId}',
  routes: {
    MERCHANT_UPDATE: '/v1/merchant/merchantUpdate',
    MERCHANT_STATUS: '/v1/merchant/merchantStatus',
    EVENTS_ACKNOWLEDGMENT: '/v1/events:acknowledge',
  },
};
