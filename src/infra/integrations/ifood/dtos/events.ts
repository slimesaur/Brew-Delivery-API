import { DeliveryAddress, Payments, Item, Option } from './detail';
import { ChangeType, Events, OrderPatched, RequestDriverFailed } from './enums';

type IEventKeys = keyof typeof Events;

interface IChanged<T extends number | string = number> {
  from: T;
  to: T;
}

interface IItemChanged extends Record<OrderPatched, unknown> {
  [OrderPatched.DELETE_ITEMS]: Pick<Item, 'id' | 'externalCode'> & {
    uniqueId: string;
  };
  [OrderPatched.ADD_ITEMS]: Pick<
    Item,
    'id' | 'externalCode' | 'unitPrice' | 'optionsPrice' | 'totalPrice'
  > & {
    uniqueId: string;
    options: Pick<Option, 'id' | 'externalCode' | 'quantity' | 'unitPrice'>;
  };
  [OrderPatched.EDIT_ITEMS]: Pick<Item, 'id' | 'externalCode' | 'unitPrice'> & {
    changes: {
      optionsChanges: Array<{
        changeType: ChangeType;
        options: Array<{
          id: string;
          externalCode: string;
          quantity: number | IChanged;
          unitPrice: number;
        }>;
      }>;
      quantity: IChanged;
      unit: IChanged<string>;
    };
    optionsPrice: IChanged;
    totalPrice: IChanged;
  };
}

interface IChange<T extends OrderPatched = OrderPatched.EDIT_ITEMS> {
  changeType: T;
  items: IItemChanged[T];
}

interface IMetadata extends Record<IEventKeys, unknown> {
  DELIVERY_DROP_CODE_REQUESTED: { CODE: string };
  ASSIGN_DRIVER: { workerPhone: string; workerName: string };
  DELIVERY_ADDRESS_CHANGE_REQUESTED: { address: DeliveryAddress };
  REQUEST_DRIVER_FAILED: { rejectReaseon: RequestDriverFailed };
  ORDER_PATCHED: {
    changes: Array<IChange>;
    total: { subtotal: IChanged };
    payments: Payments;
  };
  HANDSHAKE_DISPUTE: { disputeId: string };
  HANDSHAKE_SETTLEMENT: { disputeId: string };
}

interface IEventIFood<T extends IEventKeys = 'PLACED'> {
  id: string;
  code: Events;
  fullCode: T;
  orderId: string;
  merchantId: string;
  createdAt: string; // DATE
  metadata: IMetadata[T];
}

export { IEventIFood, IChange };
