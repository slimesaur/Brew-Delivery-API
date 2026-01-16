import { Either, right } from '@/core/either';
import { Company } from '@/domain/enterprise/entities';
import { Injectable } from '@nestjs/common';

import { CompaniesRepository } from '../../repositories';

interface FetchMenuNearbyCompaniesUseCaseRequest {
  latitude: number;
  longitude: number;
  radius?: number;
}

type FetchMenuNearbyCompaniesUseCaseResponse = Either<
  null,
  { companies: Company[] }
>;

@Injectable()
export class FetchMenuNearbyCompaniesUseCase {
  constructor(private companiesRepository: CompaniesRepository) {}

  async execute({
    latitude,
    longitude,
    radius = 10,
  }: FetchMenuNearbyCompaniesUseCaseRequest): Promise<FetchMenuNearbyCompaniesUseCaseResponse> {
    const companies = await this.companiesRepository.findManyNearby({
      latitude,
      longitude,
      radius,
    });

    return right({ companies });
  }
}
