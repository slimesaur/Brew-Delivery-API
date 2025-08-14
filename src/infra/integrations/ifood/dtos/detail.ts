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

interface Sponsorship {
  name: string;
  value: number;
  description: string;
}

interface ICampaign {
  id?: string;
  name?: string;
}

interface Benefit {
  targetId?: string;
  sponsorshipValues: Sponsorship[];
  value: number;
  target: 'CART' | 'DELIVERY_FEE' | 'ITEM' | 'PROGRESSIVE_DISCOUNT_ITEM';
  campaign?: ICampaign;
}

interface Cash {
  changeFor: number;
}

interface Card {
  brand: string;
}

interface Transaction {
  authorizationCode: string;
  acquirerDocument: string;
}

interface PaymentMethod {
  wallet?: {
    name: string;
  };
  method: string;
  prepaid: boolean;
  currency: string;
  type: 'ONLINE' | 'OFFLINE';
  value: number;
  cash?: Cash;
  card?: Card;
  transaction?: Transaction;
}

export interface Payments {
  methods: PaymentMethod[];
  pending: number;
  prepaid: number;
}

interface Merchant {
  name: string;
  id: string;
}

interface Total {
  benefits?: number;
  deliveryFee?: number;
  orderAmount?: number;
  subTotal?: number;
  additionalFees?: number;
}

interface Scale {
  minQuantity: number;
  price: number;
}

interface ScalePrices {
  defaultPrice: number;
  scales: Scale[];
}

interface Customization {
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

export interface Option {
  unitPrice: number;
  unit: string;
  ean?: string;
  quantity: number;
  externalCode?: string; // OK
  price: number;
  name: string;
  groupName?: string;
  type?: string;
  index: number;
  id: string;
  addition: number;
  customizations?: Customization[];
}

export interface Item {
  unitPrice: number;
  quantity: number;
  externalCode?: string;
  totalPrice: number;
  index: number;
  unit: string;
  ean?: string;
  price: number;
  scalePrices?: ScalePrices;
  observations?: string;
  imageUrl?: string;
  name: string;
  type?: string;
  options?: Option[];
  id: string;
  uniqueId: string;
  optionsPrice: number;
}

interface Phone {
  number: string;
  localizer?: string;
  localizerExpiration?: string; // DATE
}

interface Customer {
  phone?: Phone;
  documentNumber?: string;
  name: string;
  ordersCountOnMerchant: number;
  segmentation?: Segmentation;
  id: string;
}

interface Liability {
  name?: string;
  percentage?: number;
}

interface AdditionalFee {
  type: string;
  value: number;
  description: string;
  fullDescription: string;
  liabilities?: Liability[];
}

interface Coordinates {
  latitude: number;
  longitude: number;
}

export interface DeliveryAddress {
  reference?: string;
  country: string;
  streetName: string;
  formattedAddress: string;
  streetNumber: string;
  city: string;
  postalCode: string;
  coordinates: Coordinates;
  neighborhood?: string;
  state: string;
  complement?: string;
}

interface Delivery {
  mode: DeliveryMode;
  pickupCode: string;
  description: string;
  deliveredBy: DeliveryBy;
  deliveryAddress: DeliveryAddress;
  deliveryDateTime: string; // DATE
}

interface Schedule {
  deliveryDateTimeStart: string; // DATE
  deliveryDateTimeEnd: string; // DATE
}

interface Indoor {
  mode: IndoorMode;
  deliveryDateTime: string; // DATE
  table?: string;
}

interface DineIn {
  deliveryDateTime: string; // DATE
}

interface ITakeout {
  mode: TakeoutMode;
  takeoutDateTime: string; // DATE
}

interface Picking {
  picker?: string;
  replacementOptions?: ReplacementOptions;
}

export interface IOrderDetails {
  benefits?: Benefit[];
  orderType: OrderType;
  payments: Payments;
  merchant: Merchant;
  salesChannel?: string;
  category?: string; // GROCERY
  picking?: Picking;
  orderTiming: OrderTiming;
  createdAt: string; // DATE
  total: Total;
  preparationStartDateTime: string; // DATE
  id: string;
  displayId: string;
  items: Item[];
  customer: Customer;
  extraInfo?: string;
  additionalFees?: AdditionalFee[];
  delivery?: Delivery;
  schedule?: Schedule;
  indoor?: Indoor;
  dineIn?: DineIn;
  takeout?: ITakeout;
}
