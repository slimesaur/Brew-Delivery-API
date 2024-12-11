import { Amount } from '@/core/entities/amount';
import { ResourceNotFoundError } from '@/core/errors';
import { NoFreightQuotationError } from '@/core/errors/user-cases/no-freight-quotation-error';
import { FakeFreightCalculator } from 'test/delivery/fake-freight-calculator';
import { makeCompany } from 'test/factories/make-company';
import { makeFreight } from 'test/factories/make-freight';
import { InMemoryCompaniesRepository } from 'test/repositories/in-memory-companies-repository';
import { InMemoryFreightsRepository } from 'test/repositories/in-memory-freights-repository';

import { FreightQuotationRequestUseCase } from './freight-quotation-request';

let inMemoryFreightsRepository: InMemoryFreightsRepository;
let inMemoryCompaniesRepository: InMemoryCompaniesRepository;
let fakeFreightCalculator: FakeFreightCalculator;
let sut: FreightQuotationRequestUseCase;

describe('Freight Quotation Request', () => {
  beforeEach(() => {
    inMemoryFreightsRepository = new InMemoryFreightsRepository();
    inMemoryCompaniesRepository = new InMemoryCompaniesRepository();
    fakeFreightCalculator = new FakeFreightCalculator();

    fakeFreightCalculator = new FakeFreightCalculator();

    sut = new FreightQuotationRequestUseCase(
      inMemoryFreightsRepository,
      inMemoryCompaniesRepository,
      fakeFreightCalculator,
    );
  });

  it('should request a freight quotation', async () => {
    const company = makeCompany({
      latitude: -25.31330448935919,
      longitude: -49.292467372286126,
    });
    const freight = makeFreight({
      companyId: company.id,
      baseValue: new Amount({ amount: 0 }),
      perKmValue: new Amount({ amount: 1 }),
      otherValues: {},
    });

    inMemoryCompaniesRepository.items.push(company);
    inMemoryFreightsRepository.items.push(freight);

    const kmExpected = 24;

    const result = await sut.execute({
      companyId: company.id.toString(),
      latitude: -25.51908963863333,
      longitude: -49.20255871502589,
      deliveryAddress: '',
      deliveryCity: '',
      deliveryCountry: '',
      deliveryNeighborhood: '',
      deliveryNumber: '',
      deliveryPostalCode: '',
      deliveryState: '',
      deliveryComplement: '',
      deliveryInstructions: '',
    });

    if (result.isLeft()) {
      expect(result.value).not.toBeInstanceOf(Error);
      return;
    }

    expect(result.isRight()).toBe(true);
    expect(result.value.order.get('deliveryFee').float).toBeCloseTo(
      kmExpected,
      2,
    );
  });

  it('should request a freight quotation using default freight settings', async () => {
    const company = makeCompany({
      latitude: -25.31330448935919,
      longitude: -49.292467372286126,
    });
    const freight = makeFreight({
      companyId: null,
      baseValue: new Amount({ amount: 0 }),
      perKmValue: new Amount({ amount: 1 }),
      otherValues: {},
    });

    inMemoryCompaniesRepository.items.push(company);
    inMemoryFreightsRepository.items.push(freight);

    const kmExpected = 24;

    const result = await sut.execute({
      companyId: company.id.toString(),
      latitude: -25.51908963863333,
      longitude: -49.20255871502589,
      deliveryAddress: '',
      deliveryCity: '',
      deliveryCountry: '',
      deliveryNeighborhood: '',
      deliveryNumber: '',
      deliveryPostalCode: '',
      deliveryState: '',
      deliveryComplement: '',
      deliveryInstructions: '',
    });

    if (result.isLeft()) {
      expect(result.value).not.toBeInstanceOf(Error);
      return;
    }

    expect(result.isRight()).toBe(true);
    expect(result.value.order.get('deliveryFee').float).toBeCloseTo(
      kmExpected,
      2,
    );
  });

  it('should return a ResourceNotFoundError when the company does not exist', async () => {
    const result = await sut.execute({
      companyId: 'invalid-id',
      latitude: -25.51908963863333,
      longitude: -49.20255871502589,
      deliveryAddress: '',
      deliveryCity: '',
      deliveryCountry: '',
      deliveryNeighborhood: '',
      deliveryNumber: '',
      deliveryPostalCode: '',
      deliveryState: '',
      deliveryComplement: '',
      deliveryInstructions: '',
    });

    expect(result.isLeft()).toBe(true);
    expect(result.value).toBeInstanceOf(ResourceNotFoundError);
  });

  it('should return a NoFreightQuotationError when the freight does not exist', async () => {
    const company = makeCompany({
      latitude: -25.31330448935919,
      longitude: -49.292467372286126,
    });

    inMemoryCompaniesRepository.items.push(company);

    const result = await sut.execute({
      companyId: company.id.toString(),
      latitude: -25.51908963863333,
      longitude: -49.20255871502589,
      deliveryAddress: '',
      deliveryCity: '',
      deliveryCountry: '',
      deliveryNeighborhood: '',
      deliveryNumber: '',
      deliveryPostalCode: '',
      deliveryState: '',
      deliveryComplement: '',
      deliveryInstructions: '',
    });

    expect(result.isLeft()).toBe(true);
    expect(result.value).toBeInstanceOf(NoFreightQuotationError);
  });

  it('should return a negative value when the distance is greater than the max distance allowed', async () => {
    const company = makeCompany({
      latitude: -25.31330448935919,
      longitude: -49.292467372286126,
    });
    const freight = makeFreight({
      companyId: null,
      maxDistance: 15,
      baseValue: new Amount({ amount: 0 }),
      perKmValue: new Amount({ amount: 1 }),
      otherValues: {},
    });

    inMemoryCompaniesRepository.items.push(company);
    inMemoryFreightsRepository.items.push(freight);

    const kmExpected = -1;

    const result = await sut.execute({
      companyId: company.id.toString(),
      latitude: -25.51908963863333,
      longitude: -49.20255871502589,
      deliveryAddress: '',
      deliveryCity: '',
      deliveryCountry: '',
      deliveryNeighborhood: '',
      deliveryNumber: '',
      deliveryPostalCode: '',
      deliveryState: '',
      deliveryComplement: '',
      deliveryInstructions: '',
    });

    if (result.isLeft()) {
      expect(result.value).not.toBeInstanceOf(Error);
      return;
    }

    expect(result.isRight()).toBe(true);
    expect(result.value.order.get('deliveryFee').float).toBeCloseTo(
      kmExpected,
      2,
    );
  });
});
