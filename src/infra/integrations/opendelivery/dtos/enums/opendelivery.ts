/**
 * OpenDelivery Order Type
 */
export enum OrderType {
  DELIVERY = 'DELIVERY',
  TAKEOUT = 'TAKEOUT',
  INDOOR = 'INDOOR',
}

/**
 * OpenDelivery Delivery By
 * Indicates who is responsible for the delivery
 */
export enum DeliveryBy {
  MERCHANT = 'MERCHANT',
  MARKETPLACE = 'MARKETPLACE',
}

/**
 * OpenDelivery Order Timing
 */
export enum OrderTiming {
  IMMEDIATE = 'IMMEDIATE',
  SCHEDULED = 'SCHEDULED',
}

/**
 * OpenDelivery Payment Method
 */
export enum PaymentMethod {
  CREDIT = 'CREDIT',
  DEBIT = 'DEBIT',
  MEAL_VOUCHER = 'MEAL_VOUCHER',
  FOOD_VOUCHER = 'FOOD_VOUCHER',
  DIGITAL_WALLET = 'DIGITAL_WALLET',
  PIX = 'PIX',
  CASH = 'CASH',
  CREDIT_DEBIT = 'CREDIT_DEBIT',
  COUPON = 'COUPON',
  REDEEM = 'REDEEM',
  PREPAID_REDEEM = 'PREPAID_REDEEM',
  OTHER = 'OTHER',
}

/**
 * OpenDelivery Payment Type
 */
export enum PaymentType {
  PREPAID = 'PREPAID',
  PENDING = 'PENDING',
}

/**
 * OpenDelivery Cancellation Codes
 */
export enum CancellationCode {
  SYSTEMIC_ISSUES = 'SYSTEMIC_ISSUES',
  DUPLICATE_APPLICATION = 'DUPLICATE_APPLICATION',
  UNAVAILABLE_ITEM = 'UNAVAILABLE_ITEM',
  RESTAURANT_WITHOUT_DELIVERY_PERSON = 'RESTAURANT_WITHOUT_DELIVERY_PERSON',
  OUTDATED_MENU = 'OUTDATED_MENU',
  ORDER_OUTSIDE_THE_DELIVERY_AREA = 'ORDER_OUTSIDE_THE_DELIVERY_AREA',
  BLOCKED_CUSTOMER = 'BLOCKED_CUSTOMER',
  OUTSIDE_DELIVERY_HOURS = 'OUTSIDE_DELIVERY_HOURS',
  INTERNAL_DIFFICULTIES_OF_THE_RESTAURANT = 'INTERNAL_DIFFICULTIES_OF_THE_RESTAURANT',
  RISK_AREA = 'RISK_AREA',
  DELIVERY_PROBLEM = 'DELIVERY_PROBLEM',
}

/**
 * OpenDelivery Cancellation Mode
 */
export enum CancellationMode {
  AUTO = 'AUTO',
  MANUAL = 'MANUAL',
}

/**
 * OpenDelivery Refund Rejection Codes
 */
export enum RefundRejectionCode {
  DISH_ALREADY_DONE = 'DISH_ALREADY_DONE',
  OUT_FOR_DELIVERY = 'OUT_FOR_DELIVERY',
  OTHER = 'OTHER',
}

/**
 * OpenDelivery Indoor Mode
 */
export enum IndoorMode {
  DEFAULT = 'DEFAULT',
  PLACE = 'PLACE',
  TAB = 'TAB',
  TERMINAL = 'TERMINAL',
}

/**
 * OpenDelivery Takeout Mode
 */
export enum TakeoutMode {
  DEFAULT = 'DEFAULT',
  PICKUP_AREA = 'PICKUP_AREA',
}
