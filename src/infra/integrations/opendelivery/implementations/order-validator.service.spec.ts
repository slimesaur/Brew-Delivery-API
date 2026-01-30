import { makeCompany } from 'test/factories/make-company';
import { makeOrder } from 'test/factories/make-order';

import { IOrderDetails } from '../dtos';

import { OpenDeliveryOrderValidatorService } from './order-validator.service';

function makeOrderDetails(override: Partial<IOrderDetails> = {}): IOrderDetails {
  return {
    id: 'order-123',
    type: 'DELIVERY',
    displayId: '123',
    createdAt: new Date().toISOString(),
    orderTiming: 'IMMEDIATE',
    merchant: { id: 'm1', name: 'Merchant' },
    items: [],
    total: {
      itemsPrice: { value: 1000, currency: 'BRL' },
      orderAmount: { value: 1000, currency: 'BRL' },
    },
    payments: { methods: [], prepaid: 0, pending: 1000 },
    customer: {
      id: 'c1',
      name: 'Customer',
      phone: { number: '+5511999999999' },
      ordersCountOnMerchant: 0,
    },
    ...override,
  };
}

describe('OpenDeliveryOrderValidatorService', () => {
  let sut: OpenDeliveryOrderValidatorService;

  beforeEach(() => {
    sut = new OpenDeliveryOrderValidatorService();
  });

  describe('99 Food - localizador normalization', () => {
    it('should set localizer to code only when extraInfo contains "localizador: CODE; other: value"', () => {
      const order = makeOrder({ localizer: null });
      const orderDetails = makeOrderDetails({
        extraInfo:
          'localizador: 20631219; precisa de talhares: sim',
      });
      const company = makeCompany();

      sut.validateOrder(order, {} as any, orderDetails, company, '99');

      expect(order.get('localizer')).toBe('20631219');
      expect(order.get('metadata')?.localizer).toBe('20631219');
    });

    it('should set localizer to code when extraInfo has only "localizador: CODE" (no semicolon)', () => {
      const order = makeOrder({ localizer: null });
      const orderDetails = makeOrderDetails({
        extraInfo: 'localizador: 20631219',
      });
      const company = makeCompany();

      sut.validateOrder(order, {} as any, orderDetails, company, '99');

      expect(order.get('localizer')).toBe('20631219');
      expect(order.get('metadata')?.localizer).toBe('20631219');
    });

    it('should not set localizer when integrationCode is not 99', () => {
      const order = makeOrder({ localizer: null });
      const orderDetails = makeOrderDetails({
        extraInfo: 'localizador: 20631219; precisa de talhares: sim',
      });
      const company = makeCompany();

      sut.validateOrder(order, {} as any, orderDetails, company, 'keeta');

      expect(order.get('localizer')).toBeNull();
    });

    it('should not set localizer when extraInfo has no localizador key', () => {
      const order = makeOrder({ localizer: null });
      const orderDetails = makeOrderDetails({
        extraInfo: 'precisa de talhares: sim',
      });
      const company = makeCompany();

      sut.validateOrder(order, {} as any, orderDetails, company, '99');

      expect(order.get('localizer')).toBeNull();
    });
  });
});
