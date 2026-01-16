import { FetchMenuNearbyCompaniesUseCase } from '@/domain/application/use-cases';
import { Public } from '@/infra/auth/public';
import { ZodValidationPipe } from '@/infra/http/pipes';
import { Controller, Get, Query } from '@nestjs/common';
import { z } from 'zod';

const querySchema = z.object({
  latitude: z.coerce.number(),
  longitude: z.coerce.number(),
  radius: z.coerce.number().optional().default(10),
});

const queryValidationPipe = new ZodValidationPipe(querySchema);

type QuerySchema = z.infer<typeof querySchema>;

@Controller('/menu/companies')
@Public()
export class FetchMenuCompaniesController {
  constructor(private fetchNearbyCompanies: FetchMenuNearbyCompaniesUseCase) {}

  @Get()
  async handle(@Query(queryValidationPipe) query: QuerySchema) {
    const { latitude, longitude, radius } = query;

    const result = await this.fetchNearbyCompanies.execute({
      latitude,
      longitude,
      radius,
    });

    if (result.isLeft()) {
      throw result.value;
    }

    return result.value.companies.map((company) => ({
      id: company.id.toString(),
      name: company.get('name'),
      shortName: company.get('shortName'),
      address: company.get('address'),
      addressNumber: company.get('addressNumber'),
      neighborhood: company.get('neighborhood'),
      city: company.get('city'),
      state: company.get('state'),
      postalCode: company.get('postalCode'),
      latitude: company.get('latitude'),
      longitude: company.get('longitude'),
      isOpen: company.get('isOpen'),
    }));
  }
}
