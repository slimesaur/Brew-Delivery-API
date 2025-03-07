export enum StatusMerchant {
  OK = 'OK',
  WARNING = 'WARNING',
  CLOSED = 'CLOSED',
  ERROR = 'ERROR',
}

export interface MerchantStatus {
  operation: string;
  salesChannel: string;
  available: boolean;
  state: StatusMerchant;
  reopenable: {
    identifier: string;
    type: 'UNAVAILABILITY';
    reopenable: boolean;
  };
  validations: Array<{
    id: string;
    code: string;
    state: StatusMerchant;
    message: {
      title: string;
      subtitle: string;
      description: string;
    };
  }>;
  message: {
    title: string;
    subtitle: string;
    description: string;
  };
}

export interface MerchantInterruption {
  id: string;
  description: string;
  start: string;
  end: string;
}

export interface CancelationReason {
  cancelCodeId: string;
  description: string;
}

export type ProvideAlternativeDispute =
  | {
      additionalTimeInMinutes: number;
      additionalTimeReason: string;
    }
  | {
      amount: {
        value: string;
        currency: string;
      };
    };
