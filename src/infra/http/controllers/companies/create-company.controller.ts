import { RegisterCompanyUseCase } from '@/domain/application/use-cases';
import { Roles } from '@/infra/auth/roles';
import { ZodValidationPipe } from '@/infra/http/pipes';
import { Body, Controller, HttpCode, Post } from '@nestjs/common';
import { z } from 'zod';

const bodySchema = z.object({
  name: z.string(),
  short_name: z.string().optional(),
  cnpj: z.string(),
  phone: z.string(),
  email: z.string(),
  address: z.string(),
  address_number: z.string(),
  neighborhood: z.string(),
  city: z.string(),
  state: z.string(),
  country: z.string(),
  postal_code: z.string(),
  latitude: z.coerce.number(),
  longitude: z.coerce.number(),
  tax: z.coerce.number(),
  ifood_id: z.string().optional(),
  ifood_use_delivery: z.boolean().optional(),
});

const bodyValidationPipe = new ZodValidationPipe(bodySchema);

type BodySchema = z.infer<typeof bodySchema>;

@Controller('/companies')
@Roles(['admin'])
export class CreateCompanyController {
  constructor(private registerCompany: RegisterCompanyUseCase) {}

  @Post()
  @HttpCode(201)
  async handle(@Body(bodyValidationPipe) body: BodySchema) {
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

    const result = await this.registerCompany.execute({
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

    if (result.isLeft()) {
      const error = result.value;

      throw error;
    }

    return result.value.company;
  }
}
