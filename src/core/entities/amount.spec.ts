import { Amount } from './amount';

describe('amount', () => {
  it('should be created and instantiated without error', () => {
    const amount = new Amount();

    expect(amount).toBeInstanceOf(Amount);
  });

  it('should create a float greater than the provided place and apply the correction', () => {
    const amount = new Amount({ places: 1, amount: 15.007 });

    expect(amount).toBeInstanceOf(Amount);
    expect(amount.float).toBe(15.007);
  });

  it('should return the float with all decimal places', () => {
    const amount = new Amount({ amount: 15.007 });

    expect(amount.floatWithPlaces).toBe('15.007');
  });

  it('should be created and instantiated without error', () => {
    const amount = new Amount();

    expect(amount).toBeInstanceOf(Amount);
  });

  it('should return $0.00 when the amount is 0', () => {
    const amount = new Amount();

    expect(amount.formatted).toBe('R$ 0,00');
  });

  it('should return $20.00 when the amount is 20', () => {
    const amount = new Amount({ amount: 20 });

    expect(amount.formatted).toBe('R$ 20,00');
  });

  it('should return $0.00 when there is a 99.97% discount on $9.50', () => {
    const amount = new Amount({ amount: 9.5 }).discount(99.97);

    expect(amount.float).toBe(0);
    expect(amount.integer).toBe(0);
  });

  it('should return $0.00 when there is a 99.97% discount on $11.00', () => {
    const amount = new Amount({ amount: 11 }).discount(99.97);

    expect(amount.float).toBe(0);
    expect(amount.integer).toBe(0);
  });

  it('should return $0.00 when there is a 100% discount on $8.50', () => {
    const amount = new Amount({ amount: 8.5 }).discount(100);

    expect(amount.float).toBe(0);
    expect(amount.integer).toBe(0);
  });

  it('should return $17.01 when there is a $3.50 discount', () => {
    const itens = [new Amount({ amount: 11 }), new Amount({ amount: 9.5 })];

    const total = itens.reduce((acc, item) => acc.add(item), new Amount());

    const percentage = new Amount({ amount: 3.5 })
      .div(total.float)
      .mul(100).float;

    const parsed = itens.map((item) => item.discount(percentage));

    const totalParsed = parsed.reduce(
      (acc, item) => acc.add(item),
      new Amount(),
    );

    expect(totalParsed.float).toBe(17.01);
    expect(totalParsed.integer).toBe(1701);
  });

  it('should return $28.50 when there is a 10.94% discount', () => {
    const itens = [new Amount({ amount: 9 }), new Amount({ amount: 23 })];

    const percentage = 10.94;

    const parsed = itens.map((item) => item.discount(percentage));

    const totalParsed = parsed.reduce(
      (acc, item) => acc.add(item),
      new Amount(),
    );

    expect(totalParsed.float).toBe(28.5);
    expect(totalParsed.integer).toBe(2850);
  });

  it('Should correctly calculate the discounts on orders', () => {
    const orders = [
      {
        lines: [
          {
            qty: 1,
            price: 6.8,
            discount: 15,
            expectedDiscount: 1.02,
            expected: 5.78,
          },
          {
            qty: 1,
            price: 12.5,
            discount: 15,
            expectedDiscount: 1.875,
            expected: 10.62,
          },
          {
            qty: 1,
            price: 19.3,
            discount: 15,
            expectedDiscount: 2.895,
            expected: 16.4,
          },
          {
            qty: 1,
            price: 18.7,
            discount: 15,
            expectedDiscount: 2.805,
            expected: 15.89,
          },
        ],
        expected: 48.69,
      },
      {
        lines: [
          {
            qty: 1,
            price: 7.5,
            discount: 15,
            expectedDiscount: 1.125,
            expected: 6.37,
          },
          {
            qty: 1,
            price: 12.5,
            discount: 15,
            expectedDiscount: 1.875,
            expected: 10.62,
          },
          {
            qty: 1,
            price: 15,
            discount: 15,
            expectedDiscount: 2.25,
            expected: 12.75,
          },
        ],
        expected: 29.74,
      },
      {
        lines: [
          {
            qty: 1,
            price: 29,
            discount: 13,
            expectedDiscount: 3.77,
            expected: 25.23,
          },
        ],
        expected: 25.23,
      },
      {
        lines: [
          {
            qty: 1,
            price: 25.5,
            discount: 13,
            expectedDiscount: 3.315,
            expected: 22.18,
          },
        ],
        expected: 22.18,
      },
    ];

    orders.map((order) => {
      const parsed = order.lines.map((line) => {
        const amount = new Amount({ amount: line.price }).discount(
          line.discount,
        );

        expect(amount.float).toBe(line.expected);

        return amount;
      });

      const total = parsed.reduce((acc, item) => acc.add(item), new Amount());

      expect(total.float).toBe(order.expected);
    });
  });

  it('should return the absolute value of a negative number', () => {
    const amount = new Amount({ amount: -10 });

    expect(amount.abs().float).toBe(10);
  });

  it('should return the negative value as an integer', () => {
    const amount = new Amount({ amount: -10 });

    expect(amount.integer).toBe(-1000);
  });

  it('should return the negative value as a float', () => {
    const amount = new Amount({ amount: -10 });

    expect(amount.float).toBe(-10);
  });
});
