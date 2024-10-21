import { InMemoryFreightsRepository } from 'test/repositories/in-memory-freights-repository';
import { expect, describe, it, beforeEach } from 'vitest';
import { DeleteFreightUseCase } from './delete-freight';
import { makeFreight } from 'test/factories/make-freight';

let freightsRepository: InMemoryFreightsRepository;
let sut: DeleteFreightUseCase;

describe('Delete Freight', () => {
  beforeEach(async () => {
    freightsRepository = new InMemoryFreightsRepository();
    sut = new DeleteFreightUseCase(freightsRepository);
  });

  it('should be able to desactive a freight', async () => {
    const freight = makeFreight();

    console.log(freightsRepository.items);

    await freightsRepository.create(freight);

    const result = await sut.execute({
      freightId: freight.id.toValue(),
    });

    if (result.isLeft()) {
      expect(result.isRight()).toBe(true);
      return;
    }

    expect(result.isRight()).toBe(true);
    console.log(freightsRepository.items);
    expect(freightsRepository.items.length).toBe(0);
  });
});
