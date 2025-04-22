export interface IAmount {
  amount: number;
  places?: number;
  isInteger?: boolean;
}

export class Amount {
  input: number;
  amount: number;
  places: number;
  isInteger: boolean;

  constructor(
    { amount, places = 2, isInteger = false }: IAmount = {
      amount: 0,
      places: 2,
      isInteger: false,
    },
  ) {
    this.input = amount;
    this.amount = amount;
    this.places = places;
    this.isInteger = isInteger;

    if (!isInteger) {
      const [, decimal] = String(amount).split('.');

      if (decimal?.length > this.places) this.places = decimal.length;

      this.amount = Amount.floatToInteger(this.input, this.places);
      this.isInteger = true;
    }
  }

  toString() {
    return this.formatted;
  }

  toJSON() {
    return this.float;
  }

  get integer(): number {
    return this.amount;
  }

  get float(): number {
    return Amount.integerToFloat(this.amount, this.places);
  }

  get floatWithPlaces(): string {
    return this.float.toFixed(this.places);
  }

  get formatted(): string {
    const numbers = this.float.toFixed(2).replace(/\./, ',');

    if (numbers.includes(',')) return `R$ ${numbers}`;

    return `R$ ${numbers.slice(0, numbers.length - 2)},${numbers.slice(
      numbers.length - 2,
    )}`;
  }

  add(value: Amount | IAmount | number): this {
    this.amount += this.parseValue(value).integer;

    this.amount = Amount.roundNumber(this.amount);

    return this;
  }

  sub(value: Amount | IAmount): this {
    this.amount -= this.parseValue(value).integer;

    this.amount = Amount.roundNumber(this.amount);

    return this;
  }

  mul(value: number): this {
    this.amount *= value;

    this.amount = Amount.roundNumber(this.amount);

    return this;
  }

  div(value: number): this {
    this.amount /= value;

    this.amount = Amount.roundNumber(this.amount);

    return this;
  }

  set(value: Amount | IAmount): this {
    let parsed: Amount;
    if (value instanceof Amount) parsed = value;
    else parsed = new Amount(value);

    this.input = parsed.input;
    this.amount = parsed.amount;
    this.places = parsed.places;
    this.isInteger = parsed.isInteger;

    return this;
  }

  discount(
    value: Amount | IAmount | number,
    mode: 'percent' | 'value' = 'percent',
  ): this {
    let percent: Amount;

    if (mode === 'value') {
      percent = this.percentage(value);
    } else {
      percent = new Amount(
        typeof value === 'number' ? { amount: value, places: 15 } : value,
      );
    }

    const discountValue = new Amount(this).mul(percent.div(100).float);

    this.sub({ amount: discountValue.float });

    return this;
  }

  percentage(value: Amount | IAmount | number): Amount {
    const parsed = this.parseValue(value);

    return new Amount({ amount: parsed.float, places: 15 })
      .div(this.float)
      .mul(100);
  }

  abs(): this {
    this.amount = Math.abs(this.amount);

    return this;
  }

  private parseValue(value: Amount | IAmount | number): Amount {
    let parsed = new Amount(
      typeof value === 'number' ? { amount: value } : value,
    );

    if (parsed.places !== this.places) {
      const factor = Math.pow(10, this.places - parsed.places);
      parsed = new Amount({
        places: this.places,
        isInteger: true,
        amount: Amount.roundNumber(parsed.integer * factor),
      });
    }

    return parsed;
  }

  static floatToInteger(value: number, places = 2): number {
    return Number(
      `${value < 0 ? '-' : ''}${value
        .toLocaleString('pt-BR', {
          minimumFractionDigits: places,
          style: 'currency',
          currency: 'BRL',
        })
        .replace(/\D/g, '')}`,
    );
  }

  static integerToFloat(value: number, places = 2): number {
    const str = String(value)
      .replace(/\D/g, '')
      .padStart(places + 1, '0');
    const index = str.length - places;

    return Number(
      `${value < 0 ? '-' : ''}${str.slice(0, index)}.${str.slice(index)}`,
    );
  }

  static roundNumber(value: number, decimals = 0): number {
    const factor: number = Math.pow(10, decimals);
    return Math.round(value * factor) / factor;
  }
}
