import { FetchNearbyCompaniesUseCase } from '@/domain/application/use-cases';
import { Roles } from '@/infra/auth/roles';
import { Controller, Get, Query } from '@nestjs/common';

@Controller('/companies/nearby')
@Roles(['admin'])
export class FetchNearbyCompaniesController {
  constructor(private fetchNearby: FetchNearbyCompaniesUseCase) {}

  @Get()
  async handle(
    @Query('latitude') latitude: number,
    @Query('longitude') longitude: number,
    @Query('radius') radius: number,
  ) {
    const companies = await this.fetchNearby.execute({
      userLatitude: Number(latitude),
      userLongitude: Number(longitude),
      radius: Number(radius),
    });

    if (companies.isLeft()) {
      throw companies.value;
    }

    return companies;
  }
}
