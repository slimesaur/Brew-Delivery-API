import {
  DeliveryBy,
  DeliveryMode,
  IndoorMode,
  OrderTiming,
  OrderType,
  ReplacementOptions,
  Segmentation,
  TakeoutMode,
} from './enums';

export interface ISponsorshipValue {
  name: string;
  value: number;
  description: string;
}

export interface ICampaign {
  id?: string;
  name?: string;
}

export interface IBenefit {
  targetId?: string;
  sponsorshipValues: ISponsorshipValue[];
  value: number;
  target: 'CART' | 'DELIVERY_FEE' | 'ITEM' | 'PROGRESSIVE_DISCOUNT_ITEM';
  campaign?: ICampaign;
}

export interface ICash {
  changeFor: number;
}

export interface ICard {
  brand: string;
}

export interface ITransaction {
  authorizationCode: string;
  acquirerDocument: string;
}

export interface IPaymentMethod {
  wallet?: {
    name: string;
  };
  method: string;
  prepaid: boolean;
  currency: string;
  type: 'ONLINE' | 'OFFLINE';
  value: number;
  cash?: ICash;
  card?: ICard;
  transaction?: ITransaction;
}

export interface IPayments {
  methods: IPaymentMethod[];
  pending: number;
  prepaid: number;
}

export interface IMerchant {
  name: string;
  id: string;
}

export interface ITotal {
  benefits?: number;
  deliveryFee?: number;
  orderAmount?: number;
  subTotal?: number;
  additionalFees?: number;
}

export interface IScale {
  minQuantity: number;
  price: number;
}

export interface IScalePrices {
  defaultPrice: number;
  scales: IScale[];
}

export interface ICustomization {
  id: string;
  name: string;
  groupName: string;
  externalCode?: string;
  type: string;
  quantity: number;
  unitPrice: number;
  addition: number;
  price: number; // unit * qty
}

export interface IOption {
  unitPrice: number;
  type: string;
  groupName: string;

  unit: string;
  ean?: string;
  quantity: number;
  externalCode?: string; // OK
  price: number;
  name: string;
  index: number;
  id: string;
  addition: number;
  customizations?: ICustomization[];
}

export interface IItem {
  unitPrice: number;
  type: string;
  quantity: number;
  externalCode?: string; // referencia interna
  totalPrice: number;
  index: number;
  unit: string;
  ean?: string;
  price: number;
  scalePrices?: IScalePrices;
  observations?: string;
  imageUrl?: string;
  name: string;
  options?: IOption[];
  id: string;
  optionsPrice: number;
}

export interface IPhone {
  number: string;
  localizer?: string;
  localizerExpiration?: string; // DATE
}

export interface ICustomer {
  phone?: IPhone;
  documentNumber?: string;
  name: string;
  ordersCountOnMerchant: number;
  segmentation?: Segmentation;
  id: string;
}

export interface ILiability {
  name?: string;
  percentage?: number;
}

export interface IAdditionalFee {
  type: string;
  value: number;
  description: string;
  fullDescription: string;
  liabilities?: ILiability[];
}

export interface ICoordinates {
  latitude: number;
  longitude: number;
}

export interface IDeliveryAddress {
  reference?: string;
  country: string;
  streetName: string;
  formattedAddress: string;
  streetNumber: string;
  city: string;
  postalCode: string;
  coordinates: ICoordinates;
  neighborhood?: string;
  state: string;
  complement?: string;
}

export interface IDelivery {
  mode: DeliveryMode;
  deliveredBy: DeliveryBy;
  deliveryAddress: IDeliveryAddress;
  deliveryDateTime: string; // DATE
}

export interface ISchedule {
  deliveryDateTimeStart: string; // DATE
  deliveryDateTimeEnd: string; // DATE
}

export interface IIndoor {
  mode: IndoorMode;
  deliveryDateTime: string; // DATE
  table?: string;
}

export interface ITakeout {
  mode: TakeoutMode;
  takeoutDateTime: string; // DATE
}

export interface IPicking {
  picker?: string;
  replacementOptions?: ReplacementOptions;
}

export interface IIFood {
  benefits: IBenefit[];
  orderType: OrderType;
  payments: IPayments;
  merchant: IMerchant;
  salesChannel: string;
  picking?: IPicking;
  orderTiming: OrderTiming;
  createdAt: string; // DATE
  total: ITotal;
  preparationStartDateTime: string; // DATE
  id: string;
  displayId: string;
  items: IItem[];
  customer: ICustomer;
  extraInfo?: string;
  additionalFees?: IAdditionalFee[];
  delivery?: IDelivery;
  schedule?: ISchedule;
  indoor?: IIndoor;
  takeout?: ITakeout;
}
