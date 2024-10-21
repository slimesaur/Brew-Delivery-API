import { makeFreight } from 'test/factories/make-freight';
import { InMemoryFreightsRepository } from 'test/repositories/in-memory-freights-repository';
import { expect, describe, it, beforeEach } from 'vitest';

import { GetFreightsUseCase } from './get-freights';

let freightsRepository: InMemoryFreightsRepository;
let sut: GetFreightsUseCase;

describe('Get Freights', () => {
  beforeEach(async () => {
    freightsRepository = new InMemoryFreightsRepository();
    sut = new GetFreightsUseCase(freightsRepository);
  });

  it('should be able to update a freight', async () => {
    const freights = [makeFreight(), makeFreight(), makeFreight()];

    await Promise.all(
      freights.map((freight) => freightsRepository.create(freight)),
    );

    const result = await sut.execute();

    if (result.isLeft()) {
      expect(result.isRight()).toBe(true);
      return;
    }

    expect(result.isRight()).toBe(true);
    expect(result.value.data.length).toBe(freights.length);
    expect(result.value.page).toBe(1);
    expect(result.value.total).toBe(freights.length);
  });
});
