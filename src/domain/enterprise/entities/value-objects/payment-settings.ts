import { ValueObject } from '@/core/entities/value-object';

export type CompanyPaymentMethod =
  | 'PIX'
  | 'CREDIT_CARD'
  | 'DEBIT_CARD'
  | 'CASH'
  | 'MEAL_VOUCHER'
  | 'FOOD_VOUCHER';

export interface PaymentMethodConfig {
  enabled: boolean;
  minValue?: number; // centavos
  maxValue?: number; // centavos
}

export interface PaymentSettingsProps {
  methods: Partial<Record<CompanyPaymentMethod, PaymentMethodConfig>>;
  defaultMethod?: CompanyPaymentMethod;
}

export class PaymentSettings extends ValueObject<PaymentSettingsProps> {
  static create(props: PaymentSettingsProps): PaymentSettings {
    return new PaymentSettings(props);
  }

  static fromJSON(json: unknown): PaymentSettings | null {
    if (!json || typeof json !== 'object') {
      return null;
    }

    const data = json as Record<string, unknown>;

    if (!data.methods || typeof data.methods !== 'object') {
      return null;
    }

    return PaymentSettings.create({
      methods: data.methods as Partial<
        Record<CompanyPaymentMethod, PaymentMethodConfig>
      >,
      defaultMethod: data.defaultMethod as CompanyPaymentMethod | undefined,
    });
  }

  get methods(): Partial<Record<CompanyPaymentMethod, PaymentMethodConfig>> {
    return this.props.methods;
  }

  get defaultMethod(): CompanyPaymentMethod | undefined {
    return this.props.defaultMethod;
  }

  isMethodEnabled(method: CompanyPaymentMethod): boolean {
    return this.props.methods[method]?.enabled ?? false;
  }

  getEnabledMethods(): CompanyPaymentMethod[] {
    return (Object.keys(this.props.methods) as CompanyPaymentMethod[]).filter(
      (method) => this.props.methods[method]?.enabled,
    );
  }

  getMethodConfig(
    method: CompanyPaymentMethod,
  ): PaymentMethodConfig | undefined {
    return this.props.methods[method];
  }
}
