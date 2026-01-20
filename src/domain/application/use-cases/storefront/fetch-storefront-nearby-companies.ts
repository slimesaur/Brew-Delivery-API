import { Either, right } from '@/core/either';
import { Company } from '@/domain/enterprise/entities';
import { Injectable } from '@nestjs/common';

import { CompaniesRepository } from '../../repositories';
import { OperatingHoursService } from '../../services';

interface FetchStorefrontNearbyCompaniesUseCaseRequest {
  latitude: number;
  longitude: number;
  radius?: number;
  filterByOpenNow?: boolean;
  timezone?: string;
}

export interface CompanyWithStatus {
  company: Company;
  isCurrentlyOpen: boolean;
}

type FetchStorefrontNearbyCompaniesUseCaseResponse = Either<
  null,
  { companies: CompanyWithStatus[] }
>;

@Injectable()
export class FetchStorefrontNearbyCompaniesUseCase {
  constructor(
    private companiesRepository: CompaniesRepository,
    private operatingHoursService: OperatingHoursService,
  ) {}

  async execute({
    latitude,
    longitude,
    radius = 10,
    filterByOpenNow = false,
    timezone = 'America/Sao_Paulo',
  }: FetchStorefrontNearbyCompaniesUseCaseRequest): Promise<FetchStorefrontNearbyCompaniesUseCaseResponse> {
    const companies = await this.companiesRepository.findManyNearby({
      latitude,
      longitude,
      radius,
    });

    const companiesWithStatus: CompanyWithStatus[] = companies.map(
      (company) => {
        const operatingHours = company.get('operatingHours');
        const isOpen = company.get('isOpen') ?? true;

        const isCurrentlyOpen =
          isOpen &&
          this.operatingHoursService.isCurrentlyOpen(operatingHours, timezone);

        return {
          company,
          isCurrentlyOpen,
        };
      },
    );

    if (filterByOpenNow) {
      return right({
        companies: companiesWithStatus.filter((c) => c.isCurrentlyOpen),
      });
    }

    return right({ companies: companiesWithStatus });
  }
}
