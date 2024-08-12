import { InMemoryCompaniesRepository } from 'test/repositories/in-memory-companies-repository';
import { expect, describe, it, beforeEach } from 'vitest';
import { FetchNearbyCompaniesUseCase } from './fetch-nearby-companies';
import { makeCompany } from 'test/factories/make-company';

let companysRepository: InMemoryCompaniesRepository;
let sut: FetchNearbyCompaniesUseCase;

describe('Fetch Nearby Companies', () => {
  beforeEach(async () => {
    companysRepository = new InMemoryCompaniesRepository();
    sut = new FetchNearbyCompaniesUseCase(companysRepository);
  });

  it('should be able to fetch nearby companys', async () => {
    const nearCompany = makeCompany({
      name: 'Near Company',
      latitude: -27.2092052,
      longitude: -49.6401091,
    });

    await companysRepository.create(nearCompany);

    await companysRepository.create(
      makeCompany({
        name: 'Far Company',
        latitude: -27.0610928,
        longitude: -49.5229501,
      }),
    );

    const result = await sut.execute({
      userLatitude: -27.2092052,
      userLongitude: -49.6401091,
    });

    expect(result.isRight()).toBe(true);
    expect(result.value?.companies).toHaveLength(1);
    expect(result.value?.companies).toEqual([
      expect.objectContaining({ name: nearCompany.name }),
    ]);
  });
});
