import { InMemoryFreightsRepository } from 'test/repositories/in-memory-freights-repository';
import { expect, describe, it, beforeEach } from 'vitest';
import { EditFreightUseCase } from './edit-freight';
import { makeFreight } from 'test/factories/make-freight';

import { UniqueEntityID } from '@/core/entities/unique-entity-id';
import { ResourceNotFoundError } from '@/core/errors';

let freightsRepository: InMemoryFreightsRepository;
let sut: EditFreightUseCase;

describe('Edit Freight', () => {
  beforeEach(async () => {
    freightsRepository = new InMemoryFreightsRepository();
    sut = new EditFreightUseCase(freightsRepository);
  });

  it('should be able to update a freight', async () => {
    const freight = makeFreight();

    await freightsRepository.create(freight);

    const baseValue = freight.props.baseValue.add(1);

    const result = await sut.execute({
      freightId: freight.id.toValue(),
      baseValue: baseValue.float,
    });

    if (result.isLeft()) {
      expect(result.isRight()).toBe(true);
      return;
    }

    expect(result.isRight()).toBe(true);
    expect(result.value?.freight?.props.baseValue.float).toBe(baseValue.float);
  });

  it('should not be able to update a freight with a freight not found', async () => {
    const freight = makeFreight();

    await freightsRepository.create(freight);

    const result = await sut.execute({
      freightId: new UniqueEntityID().toValue(),
      baseValue: freight.props.baseValue.add(1).float,
    });

    if (result.isRight()) {
      expect(result.isLeft()).toBe(true);
      return;
    }

    expect(result.isLeft()).toBe(true);
    expect(result.value).toBeInstanceOf(ResourceNotFoundError);
  });
});
