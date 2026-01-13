/**
 * OpenDelivery API Routes
 * Based on Keeta OpenDelivery specification
 */
export const Routes = {
  // Authentication
  AUTH: '/oauth/token',
  AUTHORIZATION_URL: '/oauth/authorization/url',
  MERCHANT_INFO: '/oauth/authorized/$authId/merchantInfo',

  // Merchant Onboarding
  MERCHANT_ONBOARDING: '/v1/merchantOnboarding',
  MERCHANT_STATUS: '/v1/merchant/$merchantId/status',
  MERCHANT_UPDATE: '/v1/merchantUpdate',

  // Order Events (Polling - not used in webhook mode)
  EVENTS_POLLING: '/v1/events:polling',
  EVENTS_ACKNOWLEDGMENT: '/v1/events/acknowledgment',

  // Order API
  ORDER_DETAILS: '/v1/orders/$orderId',
  CONFIRM_ORDER: '/v1/orders/$orderId/confirm',
  PREPARING: '/v1/orders/$orderId/preparing',
  READY_FOR_PICKUP: '/v1/orders/$orderId/readyForPickup',
  PIUCKUP: '/v1/orders/$orderId/pickedUp',
  REQUEST_CANCELLATION: '/v1/orders/$orderId/requestCancellation',
  ACCEPT_CANCELLATION: '/v1/orders/$orderId/acceptCancellation',
  REJECT_CANCELLATION: '/v1/orders/$orderId/dennyCancellation',
  ACCEPT_REFUND: '/v1/orders/$orderId/acceptRefund',
  REJECT_REFUND: '/v1/orders/$orderId/rejectRefund',

  // Merchant Fulfill API (when delivery is by merchant)
  DISPATCH_ORDER: '/v1/orders/$orderId/dispatch',
  DELIVERED_ORDER: '/v1/orders/$orderId/delivered',
  TRACKING_ORDER: '/v1/orders/$orderId/tracking',
  VALIDATE_CODE: '/v1/orders/$orderId/validateCode',

  // Data Decryption (for customer data in merchant delivery)
  BATCH_DECRYPT: '/v1/batchDecrypt',

  // Image Upload
  IMAGE_UPLOAD: '/v1/merchant/image/upload',
};

export type RouteKeys = keyof typeof Routes;

export interface RouteValues extends Record<RouteKeys, Record<string, string>> {
  AUTH: {};
  AUTHORIZATION_URL: {};
  MERCHANT_INFO: { authId: string };
  MERCHANT_ONBOARDING: {};
  MERCHANT_STATUS: { merchantId: string };
  MERCHANT_UPDATE: {};
  EVENTS_POLLING: {};
  EVENTS_ACKNOWLEDGMENT: {};
  ORDER_DETAILS: { orderId: string };
  CONFIRM_ORDER: { orderId: string };
  PREPARING: { orderId: string };
  READY_FOR_PICKUP: { orderId: string };
  PIUCKUP: { orderId: string };
  REQUEST_CANCELLATION: { orderId: string };
  ACCEPT_CANCELLATION: { orderId: string };
  REJECT_CANCELLATION: { orderId: string };
  ACCEPT_REFUND: { orderId: string };
  REJECT_REFUND: { orderId: string };
  DISPATCH_ORDER: { orderId: string };
  DELIVERED_ORDER: { orderId: string };
  TRACKING_ORDER: { orderId: string };
  VALIDATE_CODE: { orderId: string };
  BATCH_DECRYPT: {};
  IMAGE_UPLOAD: {};
}
