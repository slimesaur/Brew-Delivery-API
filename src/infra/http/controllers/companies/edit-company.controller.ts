import { EditCompanyUseCase } from '@/domain/application/use-cases';
import { Roles } from '@/infra/auth/roles';
import { ZodValidationPipe } from '@/infra/http/pipes';
import { Controller, HttpCode, Param, Body, Patch } from '@nestjs/common';
import { z } from 'zod';

const bodySchema = z.object({
  name: z.string().optional(),
  short_name: z.string().optional(),
  cnpj: z.string().optional(),
  phone: z.string().optional(),
  email: z.string().optional(),
  address: z.string().optional(),
  address_number: z.string().optional(),
  neighborhood: z.string().optional(),
  city: z.string().optional(),
  state: z.string().optional(),
  country: z.string().optional(),
  postal_code: z.string().optional(),
  latitude: z.coerce.number().optional(),
  longitude: z.coerce.number().optional(),
  tax: z.coerce.number().optional(),
  ifood_id: z.string().optional(),
  ifood_use_delivery: z.boolean().optional(),
});

const bodyValidationPipe = new ZodValidationPipe(bodySchema);

type BodySchema = z.infer<typeof bodySchema>;

@Controller('/companies/:id')
@Roles(['admin'])
export class EditCompanyController {
  constructor(private useCase: EditCompanyUseCase) {}

  @Patch()
  @HttpCode(200)
  async handle(
    @Body(bodyValidationPipe) body: BodySchema,
    @Param('id') id: string,
  ) {
    const {
      short_name,
      address,
      address_number,
      neighborhood,
      city,
      cnpj,
      country,
      email,
      latitude,
      longitude,
      name,
      phone,
      postal_code,
      state,
      tax,
      ifood_id,
      ifood_use_delivery,
    } = body;

    const response = await this.useCase.execute({
      companyId: id,
      shortName: short_name,
      address,
      addressNumber: address_number,
      neighborhood,
      city,
      cnpj,
      country,
      email,
      latitude,
      longitude,
      name,
      phone,
      postalCode: postal_code,
      state,
      tax,
      ifoodId: ifood_id,
      ifoodUseDelivery: ifood_use_delivery,
    });

    if (response.isLeft()) {
      throw response.value;
    }

    return response.value.company;
  }
}
