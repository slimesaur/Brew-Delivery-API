/**
 * OpenDelivery Event Types
 * Based on OpenDelivery API specification
 */
export enum Events {
  // Order lifecycle events
  CREATED = 'CREATED',
  CONFIRMED = 'CONFIRMED',
  PREPARATION_REQUESTED = 'PREPARATION_REQUESTED',
  PREPARING = 'PREPARING',
  READY_FOR_PICKUP = 'READY_FOR_PICKUP',
  PICKUP_AREA_ASSIGNED = 'PICKUP_AREA_ASSIGNED',
  PICKUP_ONGOING = 'PICKUP_ONGOING',
  PICKED_UP = 'PICKED_UP',
  DISPATCHED = 'DISPATCHED',
  DELIVERED = 'DELIVERED',
  CONCLUDED = 'CONCLUDED',

  // Cancellation events (Software Service -> Ordering Application)
  CANCELLATION_REQUESTED = 'CANCELLATION_REQUESTED',
  CANCELLATION_REQUEST_DENIED = 'CANCELLATION_REQUEST_DENIED',
  CANCELLED = 'CANCELLED',

  // Cancellation events (Ordering Application -> Software Service)
  ORDER_CANCELLATION_REQUEST = 'ORDER_CANCELLATION_REQUEST',
  CANCELLED_DENIED = 'CANCELLED_DENIED',

  // Refund events
  USER_REFUND_REQUEST = 'USER_REFUND_REQUEST',
  REFUNDED = 'REFUNDED',
  REFUND_FAILED = 'REFUND_FAILED',
}

/**
 * All event keys for type-safe access
 */
export type EventKeys = keyof typeof Events;

/**
 * Events that require creating a new order
 */
export const OrderCreationEvents = [Events.CREATED] as const;

/**
 * Events that indicate order completion
 */
export const OrderCompletionEvents = [
  Events.CONCLUDED,
  Events.DELIVERED,
] as const;

/**
 * Events that indicate order cancellation
 */
export const OrderCancellationEvents = [Events.CANCELLED] as const;

/**
 * Events that don't require internal processing
 * (just store them for auditing)
 */
export const NonInternalProcessEvents = [
  Events.USER_REFUND_REQUEST,
  Events.REFUND_FAILED,
] as const;

/**
 * Mapping from OpenDelivery events to internal event codes
 * Used for compatibility with existing order event system
 */
export const EventMapping: Record<Events, string> = {
  [Events.CREATED]: 'PLC', // PLACED
  [Events.CONFIRMED]: 'CFM', // CONFIRMED
  [Events.PREPARATION_REQUESTED]: 'PRQ', // PREPARATION_REQUESTED
  [Events.PREPARING]: 'PRP', // PREPARING
  [Events.READY_FOR_PICKUP]: 'RTP', // READY_TO_PICKUP
  [Events.PICKUP_AREA_ASSIGNED]: 'PAA', // PICKUP_AREA_ASSIGNED
  [Events.PICKUP_ONGOING]: 'PKO', // PICKUP_ONGOING
  [Events.PICKED_UP]: 'PKP', // PICKED_UP
  [Events.DISPATCHED]: 'DSP', // DISPATCHED
  [Events.DELIVERED]: 'DLV', // DELIVERED
  [Events.CONCLUDED]: 'CON', // CONCLUDED
  [Events.CANCELLATION_REQUESTED]: 'CAR', // CANCELLATION_REQUESTED
  [Events.CANCELLATION_REQUEST_DENIED]: 'CRD', // CANCELLATION_REQUEST_DENIED
  [Events.CANCELLED]: 'CAN', // CANCELLED
  [Events.ORDER_CANCELLATION_REQUEST]: 'OCR', // ORDER_CANCELLATION_REQUEST
  [Events.CANCELLED_DENIED]: 'CDN', // CANCELLED_DENIED
  [Events.USER_REFUND_REQUEST]: 'URR', // USER_REFUND_REQUEST
  [Events.REFUNDED]: 'RFD', // REFUNDED
  [Events.REFUND_FAILED]: 'RFF', // REFUND_FAILED
};
