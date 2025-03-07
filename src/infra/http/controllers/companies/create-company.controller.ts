import { RegisterCompanyUseCase } from '@/domain/application/use-cases';
import { Roles } from '@/infra/auth/roles';
import { ZodValidationPipe } from '@/infra/http/pipes';
import { Body, Controller, HttpCode, Post } from '@nestjs/common';
import { z } from 'zod';

const bodySchema = z.object({
  name: z.string(),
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
  foody_token: z.string().optional(),
  foody_webhook: z.string().optional(),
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
      foody_token,
      foody_webhook,
    } = body;

    const result = await this.registerCompany.execute({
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
      foodyToken: foody_token,
      foodyWebhook: foody_webhook,
    });

    if (result.isLeft()) {
      const error = result.value;

      throw error;
    }

    return result.value.company;
  }
}
