import { FetchStorefrontNearbyCompaniesUseCase } from '@/domain/application/use-cases';
import { Public } from '@/infra/auth/public';
import { ZodValidationPipe } from '@/infra/http/pipes';
import { Controller, Get, Query } from '@nestjs/common';
import { z } from 'zod';

const querySchema = z.object({
  latitude: z.coerce.number(),
  longitude: z.coerce.number(),
  radius: z.coerce.number().optional().default(10),
  filter_open_now: z
    .string()
    .transform((val) => val === 'true')
    .optional()
    .default('false'),
  timezone: z.string().optional().default('America/Sao_Paulo'),
});

const queryValidationPipe = new ZodValidationPipe(querySchema);

type QuerySchema = z.infer<typeof querySchema>;

@Controller('/menu/companies')
@Public()
export class FetchStorefrontCompaniesController {
  constructor(
    private fetchNearbyCompanies: FetchStorefrontNearbyCompaniesUseCase,
  ) {}

  @Get()
  async handle(@Query(queryValidationPipe) query: QuerySchema) {
    const { latitude, longitude, radius, filter_open_now, timezone } = query;

    const result = await this.fetchNearbyCompanies.execute({
      latitude,
      longitude,
      radius,
      filterByOpenNow: filter_open_now,
      timezone,
    });

    if (result.isLeft()) {
      throw result.value;
    }

    return result.value.companies.map(({ company, isCurrentlyOpen }) => ({
      id: company.id.toString(),
      name: company.get('name'),
      short_name: company.get('shortName'),
      address: company.get('address'),
      address_number: company.get('addressNumber'),
      neighborhood: company.get('neighborhood'),
      city: company.get('city'),
      state: company.get('state'),
      postal_code: company.get('postalCode'),
      latitude: company.get('latitude'),
      longitude: company.get('longitude'),
      is_open: company.get('isOpen'),
      is_currently_open: isCurrentlyOpen,
      operating_hours: company.get('operatingHours')?.toJSON() ?? null,
      payment_settings: company.get('paymentSettings')?.toJSON() ?? null,
    }));
  }
}
