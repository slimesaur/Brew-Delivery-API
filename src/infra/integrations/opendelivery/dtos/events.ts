import { Events } from './enums';

/**
 * Cancellation Reason Codes
 * Combined from OpenDelivery (openapi.yaml) and Keeta (opendelivery.json) specifications
 */
export type CancellationReasonCode =
  // OpenDelivery standard codes
  | 'SYSTEMIC_ISSUES'
  | 'DUPLICATE_APPLICATION'
  | 'UNAVAILABLE_ITEM'
  | 'RESTAURANT_WITHOUT_DELIVERY_PERSON'
  | 'OUTDATED_MENU'
  | 'ORDER_OUTSIDE_THE_DELIVERY_AREA'
  | 'BLOCKED_CUSTOMER'
  | 'OUTSIDE_DELIVERY_HOURS'
  | 'INTERNAL_DIFFICULTIES_OF_THE_RESTAURANT'
  | 'RISK_AREA'
  | 'DELIVERY_PROBLEM'
  | 'CONSUMER_CANCELLATION_REQUESTED'
  | 'OTHER_CANCELLATION_REASON'
  // Keeta-specific codes
  | 'INSUFFICIENT_DISHES'
  | 'SUSPENSION_OF_BUSINESS'
  | 'INSUFFICIENT_MANPOWER'
  | 'OTHERS';

/**
 * Refund Product in metadata
 */
export interface IRefundProduct {
  id: number;
  name: string;
  count: number;
  price: number;
  refundCount: number;
  refundPrice: number;
  skuOpenItemCode?: string;
  spuOpenItemCode?: string;
}

// ============================================================================
// Typed Metadata Interfaces (for IOpenDeliveryEventTyped)
// ============================================================================

/**
 * Base metadata (for events without specific metadata)
 */
export interface IEmptyMetadata {
  clientId?: string;
}

/**
 * Cancellation event metadata
 */
export interface ICancellationMetadata {
  code: CancellationReasonCode;
  reason: string;
  clientId?: string;
  cancelledBy?: string;
}

/**
 * Pickup area assigned metadata
 */
export interface IPickupAreaMetadata {
  pickupArea: string;
}

/**
 * Pickup ongoing metadata (Keeta-specific)
 * Contains estimated pickup time
 */
export interface IPickupOngoingMetadata {
  pickupEtaDatetime?: string;
}

/**
 * User refund request metadata
 */
export interface IRefundRequestMetadata {
  money?: number;
  currency?: string;
  partRefund?: number;
  refundProducts?: IRefundProduct[];
  afterSaleOrderId?: number;
}

/**
 * Refunded event metadata
 */
export interface IRefundedMetadata {
  refundedAmount?: number;
}

/**
 * Refund failed metadata
 */
export interface IRefundFailedMetadata {
  failureReason?: string;
}

// ============================================================================
// Event Interfaces
// ============================================================================

/**
 * Base event metadata interface
 * Contains all possible fields from different event types (optional)
 * For strict typing, use IOpenDeliveryEventTyped<T>
 */
export interface IEventMetadata {
  // Common field
  clientId?: string;

  // Pickup area
  pickupArea?: string;

  // Pickup ongoing (Keeta)
  pickupEtaDatetime?: string;

  // Cancellation
  code?: CancellationReasonCode;
  reason?: string;
  cancelledBy?: string;

  // Refund request
  money?: number;
  currency?: string;
  partRefund?: number;
  refundProducts?: IRefundProduct[];
  afterSaleOrderId?: number;

  // Refunded
  refundedAmount?: number;

  // Refund failed
  failureReason?: string;

  // Allow additional properties
  [key: string]: unknown;
}

/**
 * Base OpenDelivery Event interface
 * Used for general event handling where specific metadata type is not needed
 */
export interface IOpenDeliveryEvent {
  eventId: string;
  eventType: Events;
  orderId: string;
  orderURL: string;
  createdAt: string;
  sourceAppId?: string;
  virtualBrand?: string;
  merchantId: string; // injetado durante o recebido do webhooks
  metadata?: IEventMetadata;
}

/**
 * Cancellation event types for type discrimination
 */
type CancellationEvents =
  | Events.CANCELLED
  | Events.CANCELLATION_REQUESTED
  | Events.CANCELLATION_REQUEST_DENIED
  | Events.ORDER_CANCELLATION_REQUEST
  | Events.CANCELLED_DENIED;

/**
 * Typed OpenDelivery Event Interface
 * Generic type parameter allows type-safe access to event-specific metadata
 *
 * @example
 * // Type-safe access to cancellation metadata
 * const event: IOpenDeliveryEventTyped<Events.CANCELLED> = ...;
 * console.log(event.metadata.code); // CancellationReasonCode
 * console.log(event.metadata.reason); // string
 *
 * @example
 * // Type-safe access to pickup area metadata
 * const event: IOpenDeliveryEventTyped<Events.PICKUP_AREA_ASSIGNED> = ...;
 * console.log(event.metadata.pickupArea); // string
 */
export interface IOpenDeliveryEventTyped<T extends Events> {
  eventId: string;
  eventType: T;
  orderId: string;
  orderURL: string;
  createdAt: string;
  sourceAppId?: string;
  virtualBrand?: string;
  metadata: T extends CancellationEvents
    ? ICancellationMetadata
    : T extends Events.PICKUP_AREA_ASSIGNED
      ? IPickupAreaMetadata
      : T extends Events.PICKUP_ONGOING
        ? IPickupOngoingMetadata
        : T extends Events.USER_REFUND_REQUEST
          ? IRefundRequestMetadata
          : T extends Events.REFUNDED
            ? IRefundedMetadata
            : T extends Events.REFUND_FAILED
              ? IRefundFailedMetadata
              : IEmptyMetadata;
}

/**
 * Webhook Headers
 * Security headers included in webhook requests
 */
export interface IWebhookHeaders {
  'x-app-id': string;
  'x-app-merchantid': string;
  'x-app-signature': string;
}
