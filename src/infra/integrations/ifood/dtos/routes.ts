export const Routes = {
  AUTH: '/authentication/v1.0/oauth/token',
  LIST_MERCHANTS: '/merchant/v1.0/merchants',
  MERCHANT_DETAILS: '/merchant/v1.0/merchants/$merchantId',
  MERCHANT_STATUS: '/merchant/v1.0/merchants/$merchantId/status',
  MERCHANT_STATUS_OPERATION:
    '/merchant/v1.0/merchants/$merchantId/status/$operation',
  INTERRUPTIONS: '/merchant/v1.0/merchants/$merchantId/interruptions',
  INTERRUPTION_CREATE: '/merchant/v1.0/merchants/$merchantId/interruptions',
  INTERRUPTION_DELETE:
    '/merchant/v1.0/merchants/$merchantId/interruptions/$interruptionId',
  OPENING_HOURS: '/merchant/v1.0/merchants/$merchantId/opening-hours',
  OPENING_HOURS_CREATE: '/merchant/v1.0/merchants/$merchantId/opening-hours',
  EVENTS_POLLING: '/events/v1.0/events:polling',
  EVENTS_ACKNOWLEDGMENT: '/events/v1.0/events/acknowledgment',
  ORDER_DETAILS: '/order/v1.0/orders/$orderId',
  ORDER_VIRTUAL_BAG: '/order/v1.0/orders/$orderId/virtual-bag',
  CONFIRM_ORDER: '/order/v1.0/orders/$orderId/confirm',
  START_ORDER: '/order/v1.0/orders/$orderId/startPreparation',
  READY_ORDER: '/order/v1.0/orders/$orderId/readyToPickup',
  DISPATCH_ORDER: '/order/v1.0/orders/$orderId/dispatch',
  LIST_CANCELLATIONS_ORDER: '/order/v1.0/orders/$orderId/cancellationReasons',
  CANCELLATION_ORDER: '/order/v1.0/orders/$orderId/requestCancellation',
  ORDER_TRACKING: '/order/v1.0/orders/$orderId/tracking',
  REQUEST_DRIVER: '/order/v1.0/orders/$orderId/requestDriver',
  CANCEL_REQUEST_DRIVER: '/order/v1.0/orders/$orderId/cancelRequestDriver',
  ACCEPT_DISPUTE: '/order/v1.0/disputes/$disputeId/accept',
  REJECT_DISPUTE: '/order/v1.0/disputes/$disputeId/reject',
  ALTERNATIVE_DISPUTE:
    '/order/v1.0/disputes/$disputeId/alternatives/$alternativeId',
  VALIDATE_PICKUP_CODE: '/order/v1.0/orders/$orderId/validatePickupCode',
  VERIFY_DELIVERY_CODE: '/order/v1.0/orders/$orderId/verifyDeliveryCode',
  LOGISTICS_ORDER_DETAILS: '/logistics/v1.0/orders/$orderId',
  LOGISTICS_ASSIGN_DRIVER: '/logistics/v1.0/orders/$orderId/assignDriver',
  LOGISTICS_GOING_TO_ORIGIN: '/logistics/v1.0/orders/$orderId/goingToOrigin',
  LOGISTICS_ARRIVED_AT_ORIGIN:
    '/logistics/v1.0/orders/$orderId/arrivedAtOrigin',
  LOGISTICS_DISPATCH: '/logistics/v1.0/orders/$orderId/dispatch',
  LOGISTICS_ARRIVED_AT_DESTINATION:
    '/logistics/v1.0/orders/$orderId/arrivedAtDestination',
  LOGISTICS_VERIFY_DELIVERY_CODE:
    '/logistics/v1.0/orders/$orderId/verifyDeliveryCode',
  SHIPPING_DELIVERY_AVAILABILITIES:
    '/shipping/v1.0/merchants/$merchantId/deliveryAvailabilities',
  SHIPPING_DELIVERY_AVAILABILITIES_ORDER:
    '/shipping/v1.0/orders/$orderId/deliveryAvailabilities',
  SHIPPING_REQUEST_DRIVER_EXTERNAL:
    '/shipping/v1.0/merchants/$merchantId/orders',
  SHIPPING_REQUEST_DRIVER_IFOOD: '/shipping/v1.0/orders/$orderId/requestDriver',
  SHIPPING_ACCEPT_ADDRESS_CHANGE:
    '/shipping/v1.0/orders/$orderId/acceptDeliveryAddressChange',
  SHIPPING_REQUEST_ADDRESS_CHANGE:
    '/shipping/v1.0/orders/$orderId/deliveryAddressChangeRequest',
  SHIPPING_DENY_ADDRESS_CHANGE:
    '/shipping/v1.0/orders/$orderId/denyDeliveryAddressChange',
  SHIPPING_CONFIRM_USER_ADDRESS:
    '/shipping/v1.0/orders/$orderId/userConfirmAddress',
  SHIPPING_CANCELLATION_REASONS:
    '/shipping/v1.0/orders/$orderId/cancellationReasons',
  SHIPPING_CANCEL_ORDER: '/shipping/v1.0/orders/$orderId/cancel',
  SHIPPING_CANCEL_REQUEST_DRIVER:
    '/shipping/v1.0/orders/$orderId/cancelRequestDriver',
  SHIPPING_SAFE_DELIVERY: '/shipping/v1.0/orders/$orderId/safeDelivery',
  SHIPPING_TRACKING: '/shipping/v1.0/orders/$orderId/tracking',
  CATALOG_LIST: '/catalog/v2.0/merchants/$merchantId/catalogs',
  CATALOG_UNSELLABLE_ITEMS:
    '/catalog/v2.0/merchants/$merchantId/catalogs/$catalogId/unsellableItems',
  CATALOG_SELLABLE_ITEMS:
    '/catalog/v2.0/merchants/$merchantId/catalogs/$groupId/sellableItems',
  CATALOG_VERSION: '/catalog/v2.0/merchants/$merchantId/catalog/version',
  CATALOG_CATEGORIES:
    '/catalog/v2.0/merchants/$merchantId/catalogs/$catalogId/categories',
  CATALOG_CATEGORY_CREATE:
    '/catalog/v2.0/merchants/$merchantId/catalogs/$catalogId/categories',
  CATALOG_CATEGORY_DETAILS:
    '/catalog/v2.0/merchants/$merchantId/catalogs/$catalogId/categories/$categoryId',
  CATALOG_CATEGORY_EDIT:
    '/catalog/v2.0/merchants/$merchantId/catalogs/$catalogId/categories/$categoryId',
  CATALOG_CATEGORY_ITEMS:
    '/catalog/v2.0/merchants/$merchantId/categories/$categoryId/items',
  CATALOG_CATEGORY_DELETE:
    '/catalog/v2.0/merchants/$merchantId/categories/$categoryId',
  CATALOG_PRODUCTS: '/catalog/v2.0/merchants/$merchantId/products',
  CATALOG_PRODUCT_CREATE: '/catalog/v2.0/merchants/$merchantId/products',
  CATALOG_PRODUCT_EDIT:
    '/catalog/v2.0/merchants/$merchantId/products/$productId',
  CATALOG_PRODUCT_DELETE:
    '/catalog/v2.0/merchants/$merchantId/products/$productId',
  CATALOG_PRODUCT_STATUS_BATCH:
    '/catalog/v2.0/merchants/$merchantId/products/status',
  CATALOG_PRODUCT_PRICE_BATCH:
    '/catalog/v2.0/merchants/$merchantId/products/price',
  CATALOG_PRODUCT_EXTERNAL_CODE:
    '/catalog/v2.0/merchants/$merchantId/products/externalCode/$externalCode',
  CATALOG_PRODUCT_DETAILS:
    '/catalog/v2.0/merchants/$merchantId/product/$productId',
  CATALOG_ITEM_DELETE:
    '/catalog/v2.0/merchants/$merchantId/categories/$categoryId/products/$productId',
  CATALOG_ITEM_FLAT: '/catalog/v2.0/merchants/$merchantId/items/$itemId/flat',
  CATALOG_ITEM_CREATE_UPDATE: '/catalog/v2.0/merchants/$merchantId/items',
  CATALOG_ITEM_PRICE: '/catalog/v2.0/merchants/$merchantId/items/price',
  CATALOG_ITEM_STATUS: '/catalog/v2.0/merchants/$merchantId/items/status',
  CATALOG_ITEM_EXTERNAL_CODE:
    '/catalog/v2.0/merchants/$merchantId/items/externalCode',
  CATALOG_OPTION_GROUPS_LIST:
    '/catalog/v2.0/merchants/$merchantId/optionGroups',
  CATALOG_OPTION_GROUP_UPDATE:
    '/catalog/v2.0/merchants/$merchantId/optionGroups/$optionGroupId',
  CATALOG_OPTION_GROUP_DELETE:
    '/catalog/v2.0/merchants/$merchantId/optionGroups/$optionGroupId',
  CATALOG_OPTION_GROUP_DISASSOCIATE_PRODUCT:
    '/catalog/v2.0/merchants/$merchantId/optionGroups/$optionGroupId/products/$productId',
  CATALOG_OTION_GROUP_UPDATE_STATUS:
    '/catalog/v2.0/merchants/$merchantId/optionGroups/$optionGroupId/status',
  CATALOG_OPTION_UPDATE_PRICE:
    '/catalog/v2.0/merchants/$merchantId/options/price',
  CATALOG_OPTION_UPDATE_EXTERNAL_CODE:
    '/catalog/v2.0/merchants/$merchantId/options/externalCode',
  CATALOG_OPTION_UPDATE_STATUS:
    '/catalog/v2.0/merchants/$merchantId/options/status',
  CATALOG_BATCH_OPERATION: '/catalog/v2.0/merchants/$merchantId/batch/$batchId',
  CATALOG_STOCK_UPDATE: '/catalog/v2.0/merchants/$merchantId/inventory',
  CATALOG_STOCK_DETAILS:
    '/catalog/v2.0/merchants/$merchantId/inventory/$productId',
  CATALOG_STOCK_DELETE_BATCH:
    '/catalog/v2.0/merchants/$merchantId/inventory/batchDelete',
  CATALOG_IMAGE_UPLOAD: '/catalog/v2.0/merchants/$merchantId/image/upload',
  CATALOG_VERSION_UPGRADE:
    '/catalog/v2.0/merchants/$merchantId/version/upgrade',
  CATALOG_VERSION_DOWNGRADE:
    '/catalog/v2.0/merchants/$merchantId/version/downgrade',
  PICKING_ADD_ITEM: '/picking/v1.0/orders/$orderId/items',
  PICKING_REPLACE_ITEM: '/picking/v1.0/orders/$orderId/items/$uniqueId/replace',
  PICKING_MODIFY_ITEM: '/picking/v1.0/orders/$orderId/items/$uniqueId',
  PICKING_REMOVE_ITEM: '/picking/v1.0/orders/$orderId/items/$uniqueId',
  PICKING_START_SEPARATION: '/picking/v1.0/orders/$orderId/startSeparation',
  PICKING_END_SEPARATION: '/picking/v1.0/orders/$orderId/endSeparation',
  PROMOTION_CREATE: '/promotino/v1.0/merchants/$merchantId/promotions',
  PROMOTION_ITEMS_DETAILS:
    '/promotino/v1.0/merchants/$merchantId/promotions/$aggregationId/items',
  ITEM_INTEGRATION_POST: '/item/v1.0/ingestion/$merchantId?reset=$resetCatalog',
  ITEM_INTEGRATION_PATCH: '/item/v1.0/ingestion/$merchantId',
};

export type RouteKeys = keyof typeof Routes;

export interface RouteValues extends Record<RouteKeys, any> {
  AUTH: {};
  LIST_MERCHANTS: {};
  MERCHANT_DETAILS: { merchantId: string };
  MERCHANT_STATUS: { merchantId: string };
  MERCHANT_STATUS_OPERATION: { merchantId: string; operation: string };
  INTERRUPTIONS: { merchantId: string };
  INTERRUPTION_CREATE: { merchantId: string };
  INTERRUPTION_DELETE: { merchantId: string; interruptionId: string };
  OPENING_HOURS: { merchantId: string };
  OPENING_HOURS_CREATE: { merchantId: string };
  EVENTS_POLLING: {};
  EVENTS_ACKNOWLEDGMENT: {};
  ORDER_DETAILS: { orderId: string };
  ORDER_VIRTUAL_BAG: { orderId: string };
  CONFIRM_ORDER: { orderId: string };
  START_ORDER: { orderId: string };
  READY_ORDER: { orderId: string };
  DISPATCH_ORDER: { orderId: string };
  LIST_CANCELLATIONS_ORDER: { orderId: string };
  CANCELLATION_ORDER: { orderId: string };
  ORDER_TRACKING: { orderId: string };
  REQUEST_DRIVER: { orderId: string };
  CANCEL_REQUEST_DRIVER: { orderId: string };
  ACCEPT_DISPUTE: { disputeId: string };
  REJECT_DISPUTE: { disputeId: string };
  ALTERNATIVE_DISPUTE: { disputeId: string; alternativeId: string };
  VALIDATE_PICKUP_CODE: { orderId: string };
  VERIFY_DELIVERY_CODE: { orderId: string };
  LOGISTICS_ORDER_DETAILS: { orderId: string };
  LOGISTICS_ASSIGN_DRIVER: { orderId: string };
  LOGISTICS_GOING_TO_ORIGIN: { orderId: string };
  LOGISTICS_ARRIVED_AT_ORIGIN: { orderId: string };
  LOGISTICS_DISPATCH: { orderId: string };
  LOGISTICS_ARRIVED_AT_DESTINATION: { orderId: string };
  LOGISTICS_VERIFY_DELIVERY_CODE: { orderId: string };
  SHIPPING_DELIVERY_AVAILABILITIES: { merchantId: string };
  SHIPPING_DELIVERY_AVAILABILITIES_ORDER: { orderId: string };
  SHIPPING_REQUEST_DRIVER_EXTERNAL: { merchantId: string };
  SHIPPING_REQUEST_DRIVER_IFOOD: { orderId: string };
  SHIPPING_ACCEPT_ADDRESS_CHANGE: { orderId: string };
  SHIPPING_REQUEST_ADDRESS_CHANGE: { orderId: string };
  SHIPPING_DENY_ADDRESS_CHANGE: { orderId: string };
  SHIPPING_CONFIRM_USER_ADDRESS: { orderId: string };
  SHIPPING_CANCELLATION_REASONS: { orderId: string };
  SHIPPING_CANCEL_ORDER: { orderId: string };
  SHIPPING_CANCEL_REQUEST_DRIVER: { orderId: string };
  SHIPPING_SAFE_DELIVERY: { orderId: string };
  SHIPPING_TRACKING: { orderId: string };
  CATALOG_LIST: { merchantId: string };
  CATALOG_UNSELLABLE_ITEMS: { merchantId: string; catalogId: string };
  CATALOG_SELLABLE_ITEMS: { merchantId: string; groupId: string };
  CATALOG_VERSION: { merchantId: string };
  CATALOG_CATEGORIES: { merchantId: string; catalogId: string };
  CATALOG_CATEGORY_CREATE: { merchantId: string; catalogId: string };
  CATALOG_CATEGORY_DETAILS: {
    merchantId: string;
    catalogId: string;
    categoryId: string;
  };
  CATALOG_CATEGORY_EDIT: {
    merchantId: string;
    catalogId: string;
    categoryId: string;
  };
  CATALOG_CATEGORY_ITEMS: { merchantId: string; categoryId: string };
  CATALOG_CATEGORY_DELETE: { merchantId: string; categoryId: string };
  CATALOG_PRODUCTS: { merchantId: string };
  CATALOG_PRODUCT_CREATE: { merchantId: string };
  CATALOG_PRODUCT_EDIT: { merchantId: string; productId: string };
  CATALOG_PRODUCT_DELETE: { merchantId: string; productId: string };
  CATALOG_PRODUCT_STATUS_BATCH: { merchantId: string };
  CATALOG_PRODUCT_PRICE_BATCH: { merchantId: string };
  CATALOG_PRODUCT_EXTERNAL_CODE: { merchantId: string; externalCode: string };
  CATALOG_PRODUCT_DETAILS: { merchantId: string; productId: string };
  CATALOG_ITEM_DELETE: {
    merchantId: string;
    categoryId: string;
    $productId: string;
  };
  CATALOG_ITEM_FLAT: { merchantId: string; $itemId: string };
  CATALOG_ITEM_CREATE_UPDATE: { merchantId: string };
  CATALOG_ITEM_PRICE: { merchantId: string };
  CATALOG_ITEM_STATUS: { merchantId: string };
  CATALOG_ITEM_EXTERNAL_CODE: { merchantId: string };
  CATALOG_OPTION_GROUPS_LIST: { merchantId: string };
  CATALOG_OPTION_GROUP_UPDATE: { merchantId: string; optionGroupId: string };
  CATALOG_OPTION_GROUP_DELETE: { merchantId: string; optionGroupId: string };
  CATALOG_OPTION_GROUP_DISASSOCIATE_PRODUCT: {
    merchantId: string;
    optionGroupId: string;
    productId: string;
  };
  CATALOG_OTION_GROUP_UPDATE_STATUS: {
    merchantId: string;
    optionGroupId: string;
  };
  CATALOG_OPTION_UPDATE_PRICE: { merchantId: string };
  CATALOG_OPTION_UPDATE_EXTERNAL_CODE: { merchantId: string };
  CATALOG_OPTION_UPDATE_STATUS: { merchantId: string };
  CATALOG_BATCH_OPERATION: { merchantId: string; $batchId: string };
  CATALOG_STOCK_UPDATE: { merchantId: string };
  CATALOG_STOCK_DETAILS: { merchantId: string; productId: string };
  CATALOG_STOCK_DELETE_BATCH: { merchantId: string };
  CATALOG_IMAGE_UPLOAD: { merchantId: string };
  CATALOG_VERSION_UPGRADE: { merchantId: string };
  CATALOG_VERSION_DOWNGRADE: { merchantId: string };
  PICKING_ADD_ITEM: { orderId: string };
  PICKING_REPLACE_ITEM: { orderId: string; uniqueId: string };
  PICKING_MODIFY_ITEM: { orderId: string; uniqueId: string };
  PICKING_REMOVE_ITEM: { orderId: string; uniqueId: string };
  PICKING_START_SEPARATION: { orderId: string };
  PICKING_END_SEPARATION: { orderId: string };
  PROMOTION_CREATE: { merchantId: string };
  PROMOTION_ITEMS_DETAILS: { merchantId: string; aggregationId: string };
  ITEM_INTEGRATION_POST: { $merchantId: string; resetCatalog: string };
  ITEM_INTEGRATION_PATCH: { $merchantId: string };
}
