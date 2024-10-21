import { makeFreight } from 'test/factories/make-freight';
import { InMemoryFreightsRepository } from 'test/repositories/in-memory-freights-repository';

import { RegisterFreightUseCase } from './register-freight';

let inMemoryFreightsRepository: InMemoryFreightsRepository;

let sut: RegisterFreightUseCase;

describe('Register Freight', () => {
  beforeEach(() => {
    inMemoryFreightsRepository = new InMemoryFreightsRepository();

    sut = new RegisterFreightUseCase(inMemoryFreightsRepository);
  });

  it('should be able to register a new freight', async () => {
    const freight = makeFreight();

    const result = await sut.execute({
      maxDistance: freight.props.maxDistance,
      otherValues: Object.keys(freight.props.otherValues).reduce((acc, key) => {
        return {
          ...acc,
          [key]: freight.props.otherValues[key].float,
        };
      }, {}),
      baseValue: freight.props.baseValue.float,
      perKmValue: freight.props.perKmValue.float,
      companyId: freight.props.companyId?.toString(),
    });

    expect(result.isRight()).toBe(true);
    expect(result.value).toEqual({
      freight: inMemoryFreightsRepository.items[0],
    });
  });
});
