import { Either, right } from '@/core/either';
import { Company } from '@/domain/enterprise/entities';
import { Injectable } from '@nestjs/common';

import { CompaniesRepository } from '../../repositories';

interface FetchNearbyCompaniesUseCaseRequest {
  userLatitude: number;
  userLongitude: number;
  radius?: number;
}

type FetchNearbyCompaniesUseCaseResponse = Either<
  null,
  {
    companies: Company[];
  }
>;

@Injectable()
export class FetchNearbyCompaniesUseCase {
  constructor(private companiesRepository: CompaniesRepository) {}

  async execute({
    userLatitude,
    userLongitude,
    radius = 10,
  }: FetchNearbyCompaniesUseCaseRequest): Promise<FetchNearbyCompaniesUseCaseResponse> {
    const companies = await this.companiesRepository.findManyNearby({
      latitude: userLatitude,
      longitude: userLongitude,
      radius,
    });

    return right({
      companies,
    });
  }
}
