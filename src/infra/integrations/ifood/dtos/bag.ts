interface Money {
  currency: string;
  value: number;
}

interface Window {
  from: string; // DATE;
  to: string; // DATE;
}

interface Address {
  streetName: string;
  city: string;
  complement?: string;
  country: string; // ISO 3166 country code
  district?: string;
  latitude: number;
  longitude: string;
  state: string; // AM, SP, ARA, CAU e etc
  streetNumber: string;
  zipCode: string;
}

interface Phone {
  phone: string;
}

interface Document {
  type: string;
  value: string;
}

interface Localizer {
  code: string;
  phone: string;
}

interface IMerchant {
  id: string;
  name: string;
  cnpj: string;
  address: Address;
  phones: Phone[];
}

interface SallesChannel {
  name: string; // FOOD, POS, DIGITAL_CATALOG
}

interface Package {
  drybag?: number;
  coldbag?: number;
}

interface Identification {
  value: string;
  type: string; // Document type like CNPJ
}

interface TaxPayer {
  identification: Identification;
}

interface Customer {
  id: string;
  name: string;
  phones: Phone[];
  email: string;
  document: Document;
  type: string; // NATURAL_PERSON or LEGAL_PERSON
  localizer: Localizer;
  birthDate?: string; // DATE
  billingAddress?: Address;
}

interface MeasureUnit {
  value?: number;
}

interface ItemPrices {
  unitValue: Money;
  salePriceKg: Money;
  grossValue: Money;
}

interface Product {
  plu?: string;
  isVariableWeight: boolean;
}

interface Item {
  uniqueId: string;
  quantity: number;
  name: string;
  ean: string;
  note?: string;
  weight: MeasureUnit;
  prices: ItemPrices;
  product: Product;
  unavailable: boolean;
}

interface BagPrices {
  grossValue: Money;
}

interface ReplacementOptions {
  mode: string; // STORE_CONTACT_CUSTOMER; STORE_CHOOSE_OTHER_ITEMS; STORE_REMOVE_ITEMS
}

interface Bag {
  items: Item[];
  prices: BagPrices;
  replacementOptions: ReplacementOptions;
}

interface DeliveryPrices {
  grossValue: Money;
}

interface DeliveryTime {
  window: Window;
}

interface Delivery {
  provider: string;
  type: string;
  destination: Address;
  prices: DeliveryPrices;
  deliveryTime: DeliveryTime;
  code: string; // LARGE_BASKET, SCHEDULING_NOW, EXPRESS, ECONOMIC, DEFAULT, FAST_DELIVERY)
}

interface TakeoutTime {
  window: Window;
}

interface Takeout {
  takeoutTime: TakeoutTime;
}

interface Preparation {
  start: string; // DATE
  end: string; // DATE
}

interface OperationMode {
  type: string;
  schedulingType: string; // IMMEDIATE, TIME_SLOT ou TIME_INTERVAL
  preparation: Preparation;
  delivery?: Delivery;
  takeout?: Takeout;
}

interface Cash {
  changeFor: Money;
}

interface Card {
  brand: string;
  cardNumber?: string;
  provider?: string;
}

interface Wallet {
  provider: string;
}

interface Digital {
  data: string; // qr code
}

interface PaymentMethod {
  name: string;
  inPerson: boolean;
  liability: string;
  amount: Money;
  cash?: Cash;
  card?: Card;
  wallet?: Wallet;
  digital?: Digital;
  uniqueId: string;
}

interface Payment {
  methods: PaymentMethod[];
}

interface Sponsorship {
  liability: string;
  amount: Money;
}

interface Benefit {
  targetId?: string;
  target: string;
  benefitIdentifier?: string;
  preAuthorizationToken?: string;
  transactionIdentifier?: string;
  authorizerId?: string;
  sponsorships: Sponsorship[];
}

interface Benefits {
  benefits: Benefit[];
}

interface InvoiceInformation {
  stateRegistration: string;
}

interface Fee {
  amount?: Money;
  uniqueId?: string;
  type?: string;
}

interface Fees {
  audience?: string;
  values?: Fee[];
  prices?: Money;
}

interface VerificationCodes {
  name?: string;
  value?: string;
}

export interface IOrderBag {
  id: string;
  shortCode: string;
  status: string;
  test: boolean;
  createdAt: string; // DATE
  package: Package;
  salesChannel: SallesChannel;
  merchant: IMerchant;
  taxPayer: TaxPayer;
  customer: Customer;
  bag: Bag;
  operationMode: OperationMode;
  payment: Payment;
  benefit: Benefits;
  invoiceInformation?: InvoiceInformation;
  fees?: Fees[];
  verificationCodes?: VerificationCodes[];
}
