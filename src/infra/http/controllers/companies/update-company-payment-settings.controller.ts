import { UpdateCompanyPaymentSettingsUseCase } from '@/domain/application/use-cases';
import { Roles } from '@/infra/auth/roles';
import { ZodValidationPipe } from '@/infra/http/pipes';
import { Body, Controller, HttpCode, Param, Put } from '@nestjs/common';
import { z } from 'zod';

const companyPaymentMethodEnum = z.enum([
  'PIX',
  'CREDIT_CARD',
  'DEBIT_CARD',
  'CASH',
  'MEAL_VOUCHER',
  'FOOD_VOUCHER',
]);

const paymentMethodConfigSchema = z.object({
  enabled: z.boolean(),
  minValue: z.number().min(0).optional(),
  maxValue: z.number().min(0).optional(),
});

const paymentSettingsSchema = z
  .object({
    methods: z.record(companyPaymentMethodEnum, paymentMethodConfigSchema),
    defaultMethod: companyPaymentMethodEnum.optional(),
  })
  .nullable();

const bodyValidationPipe = new ZodValidationPipe(paymentSettingsSchema);

type BodySchema = z.infer<typeof paymentSettingsSchema>;

@Controller('/companies/:id/payment-settings')
@Roles(['admin'])
export class UpdateCompanyPaymentSettingsController {
  constructor(private useCase: UpdateCompanyPaymentSettingsUseCase) {}

  @Put()
  @HttpCode(200)
  async handle(
    @Body(bodyValidationPipe) body: BodySchema,
    @Param('id') id: string,
  ) {
    const response = await this.useCase.execute({
      companyId: id,
      paymentSettings: body,
    });

    if (response.isLeft()) {
      throw response.value;
    }

    return response.value.company;
  }
}
