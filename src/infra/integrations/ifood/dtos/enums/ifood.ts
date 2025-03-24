enum OrderType {
  DELIVERY = 'DELIVERY',
  INDOOR = 'INDOOR',
  TAKEOUT = 'TAKEOUT',
  DINE_IN = 'DINE_IN',
}

enum ReplacementOptions {
  STORE_CHOOSE_OTHER_ITEMS = 'STORE_CHOOSE_OTHER_ITEMS',
  STORE_CONTACT_CUSTOMER = 'STORE_CONTACT_CUSTOMER',
  STORE_CANCEL_ORDER = 'STORE_CANCEL_ORDER',
  STORE_REMOVE_ITEMS = 'STORE_REMOVE_ITEMS',
}

enum OrderTiming {
  IMMEDIATE = 'IMMEDIATE',
  SCHEDULED = 'SCHEDULED',
}

enum Segmentation {
  Cliente = 'Cliente',
  'Cliente Frequente' = 'Cliente Frequente',
}

enum DeliveryMode {
  DEFAULT = 'DEFAULT',
  ECONOMIC = 'ECONOMIC',
  EXPRES = 'EXPRES',
}

enum DeliveryBy {
  IFOOD = 'IFOOD',
  MERCHANT = 'MERCHANT',
}

enum IndoorMode {
  DEFAULT = 'DEFAULT',
  TABLE = 'TABLE',
}

enum TakeoutMode {
  DEFAULT = 'DEFAULT',
  PICKUP_AREA = 'PICKUP_AREA',
}

enum PaymentMethod {
  CASH = 'CASH ',
  CREDIT = 'CREDIT ',
  DEBIT = 'DEBIT ',
  MEAL_VOUCHER = 'MEAL_VOUCHER ',
  FOOD_VOUCHER = 'FOOD_VOUCHER ',
  GIFT_CARD = 'GIFT_CARD ',
  DIGITAL_WALLET = 'DIGITAL_WALLET ',
  PIX = 'PIX ',
  OTHER = 'OTHER',
}

export {
  DeliveryBy,
  DeliveryMode,
  IndoorMode,
  OrderTiming,
  OrderType,
  ReplacementOptions,
  Segmentation,
  TakeoutMode,
  PaymentMethod,
};
