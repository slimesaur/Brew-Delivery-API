import {
  DeliveryBy,
  IndoorMode,
  OrderTiming,
  OrderType,
  PaymentMethod,
  PaymentType,
  TakeoutMode,
} from './enums';

/**
 * OpenDelivery Order Details
 * Response from GET /v1/orders/{orderId}
 */
export interface IOrderDetails {
  id: string;
  type: OrderType;
  displayId: string;
  sourceAppId?: string;
  salesChannel?: string;
  virtualBrand?: string;
  category?: 'FOOD' | 'GROCERY' | 'DRUGSTORE' | 'PETSTORE';
  createdAt: string;
  orderTiming: OrderTiming;
  preparationStartDateTime?: string;

  merchant: IMerchant;
  items: IOrderItem[];
  otherFees?: IOtherFee[];
  discounts?: IDiscount[];
  total: ITotal;
  payments: IPayment;
  taxInvoice?: ITaxInvoice;
  customer: ICustomer;

  delivery?: IDelivery;
  takeout?: ITakeout;
  indoor?: IIndoor;
  schedule?: ISchedule;

  orderPriority?: string;
  extraInfo?: string;

  // Flags for merchant actions
  sendPreparing?: boolean;
  sendDelivered?: boolean;
  sendPickedUp?: boolean;
  sendTracking?: boolean;
}

/**
 * Merchant Information
 */
export interface IMerchant {
  id: string;
  name: string;
}

export interface IPrice {
  value: number;
  currency: string;
}

/**
 * Customer Information
 */
export interface ICustomer {
  id: string;
  name: string;
  documentNumber?: string;
  phone: {
    number: string;
    extension?: string;
  };
  email?: string;
  ordersCountOnMerchant: number;
}

/**
 * Order Item
 */
export interface IOrderItem {
  id: string;
  index: number;
  name: string;
  externalCode?: string;
  unit: string;
  ean?: string;
  quantity: number;
  specialInstructions?: string;
  unitPrice: IPrice;
  originalPrice?: IPrice;
  scalePriceApplied?: boolean;
  optionsPrice?: IPrice;
  subtotalPrice?: IPrice;
  totalPrice: IPrice;
  indoor?: { productionPoint?: string };
  options?: IOrderItemOption[];
}

/**
 * Order Item Option
 */
export interface IOrderItemOption {
  id: string;
  index: number;
  name: string;
  externalCode?: string;
  unit: string;
  ean?: string;
  quantity: number;
  unitPrice: IPrice;
  originalPrice?: IPrice;
  subtotalPrice?: IPrice;
  totalPrice: IPrice;
  specialInstructions?: string;
}

/**
 * Other Fees (delivery, service, etc)
 */
export interface IOtherFee {
  name: string;
  type: 'DELIVERY_FEE' | 'SERVICE_FEE' | 'TIP' | 'OTHER';
  receivedBy: 'MARKETPLACE' | 'MERCHANT' | 'LOGISTIC_SERVICES';
  receiverDocument?: string;
  price: IPrice;
  observation?: string;
}

/**
 * Discounts
 */
export interface IDiscount {
  amount: IPrice;
  target: 'CART' | 'DELIVERY_FEE' | 'ITEM';
  targetId?: string;
  sponsorshipValues?: ISponsorshipValue[];
}

/**
 * Sponsorship Value
 */
export interface ISponsorshipValue {
  name: string;
  amount: IPrice;
  discountCode?: string;
}

/**
 * Order Total
 */
export interface ITotal {
  itemsPrice: IPrice;
  otherFees?: IPrice;
  discount?: IPrice;
  orderAmount: IPrice;
}

/**
 * Payment Information
 */
export interface IPayment {
  prepaid?: number;
  pending?: number;
  methods: IPaymentMethod[];
}

/**
 * Payment Method
 */
export interface IPaymentMethod {
  value: number;
  currency: string;
  type: PaymentType;
  method: PaymentMethod;
  brand?: string;
  methodInfo?: string;
  transaction?: {
    authorizationCode?: string;
    acquirerDocument?: string;
  };
  changeFor?: number;
}

/**
 * Tax Invoice
 */
export interface ITaxInvoice {
  issued: boolean;
  taxInvoiceURL?: string;
}

/**
 * Delivery Information
 */
export interface IDelivery {
  deliveredBy: DeliveryBy;
  deliveryAddress: IDeliveryAddress;
  estimatedDeliveryDateTime: string;
  deliveryDateTime?: string;
  pickupCode?: string;
}

/**
 * Delivery Address
 */
export interface IDeliveryAddress {
  country: string;
  state: string;
  city: string;
  district: string;
  street: string;
  number: string;
  complement?: string;
  reference?: string;
  formattedAddress: string;
  postalCode: string;
  coordinates: {
    latitude: number;
    longitude: number;
  };
}

/**
 * Takeout Information
 */
export interface ITakeout {
  mode: TakeoutMode;
  takeoutDateTime: string;
}

/**
 * Indoor Information
 */
export interface IIndoor {
  mode: IndoorMode;
  indoorDateTime: string;
  place?: string;
  tab?: string;
  seat?: string;
  waiterCode?: string;
}

/**
 * Schedule Information
 */
export interface ISchedule {
  scheduledDateTimeStart: string;
  scheduledDateTimeEnd: string;
}

/**
 * Order Confirmation Request Body
 */
export interface IOrderConfirmRequest {
  createdAt: string;
  orderExternalCode: string;
  reason?: string;
  preparationTime?: number;
}

/**
 * Order Cancellation Request Body
 */
export interface IOrderCancellationRequest {
  reason: string;
  code: string;
  mode: 'AUTO' | 'MANUAL';
  outOfStockItems?: string[];
  invalidItems?: string[];
}

/**
 * Order Dispatch Request Body
 */
export interface IOrderDispatchRequest {
  dispatchedAt?: string;
}

/**
 * Order Tracking Request Body
 */
export interface IOrderTrackingRequest {
  latitude: number;
  longitude: number;
  timestamp?: string;
}

/**
 * Refund Rejection Request Body
 */
export interface IRefundRejectionRequest {
  reason: string;
  code: 'DISH_ALREADY_DONE' | 'OUT_FOR_DELIVERY' | 'OTHER';
}

/**
 * Batch Decrypt Request Body
 */
export interface IBatchDecryptRequest {
  data: string[];
  orderId: string;
}

/**
 * Batch Decrypt Response
 */
export interface IBatchDecryptResponse {
  results: {
    encrypted: string;
    decrypted: string;
  }[];
}
