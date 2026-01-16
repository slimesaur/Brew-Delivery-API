import { UniqueEntityID } from '@/core/entities/unique-entity-id';
import { makeOrder } from 'test/factories/make-order';
import { InMemoryOrdersRepository } from 'test/repositories/in-memory-orders-repository';

import { GetClientOrdersUseCase } from './get-client-orders';

let inMemoryOrdersRepository: InMemoryOrdersRepository;
let sut: GetClientOrdersUseCase;

describe('Get Client Orders', () => {
  beforeEach(() => {
    inMemoryOrdersRepository = new InMemoryOrdersRepository();
    sut = new GetClientOrdersUseCase(inMemoryOrdersRepository);
  });

  it('should return only orders belonging to the specified client', async () => {
    const clientId = new UniqueEntityID();
    const otherClientId = new UniqueEntityID();

    const clientOrder1 = makeOrder({ clientId });
    const clientOrder2 = makeOrder({ clientId });
    const otherClientOrder = makeOrder({ clientId: otherClientId });

    inMemoryOrdersRepository.items.push(
      clientOrder1,
      clientOrder2,
      otherClientOrder,
    );

    const result = await sut.execute({
      clientId: clientId.toString(),
    });

    expect(result.isRight()).toBe(true);
    if (result.isRight()) {
      expect(result.value.data).toHaveLength(2);
      expect(
        result.value.data.every((order) =>
          order.get('clientId')?.equals(clientId),
        ),
      ).toBe(true);
    }
  });

  it('should filter orders by companyId when provided', async () => {
    const clientId = new UniqueEntityID();
    const companyId1 = new UniqueEntityID();
    const companyId2 = new UniqueEntityID();

    const order1 = makeOrder({ clientId, companyId: companyId1 });
    const order2 = makeOrder({ clientId, companyId: companyId2 });

    inMemoryOrdersRepository.items.push(order1, order2);

    const result = await sut.execute({
      clientId: clientId.toString(),
      companyId: companyId1.toString(),
    });

    expect(result.isRight()).toBe(true);
    if (result.isRight()) {
      expect(result.value.data).toHaveLength(1);
      expect(result.value.data[0].get('companyId')?.equals(companyId1)).toBe(
        true,
      );
    }
  });

  it('should return all client orders across companies when companyId is not provided', async () => {
    const clientId = new UniqueEntityID();
    const companyId1 = new UniqueEntityID();
    const companyId2 = new UniqueEntityID();

    const order1 = makeOrder({ clientId, companyId: companyId1 });
    const order2 = makeOrder({ clientId, companyId: companyId2 });

    inMemoryOrdersRepository.items.push(order1, order2);

    const result = await sut.execute({
      clientId: clientId.toString(),
    });

    expect(result.isRight()).toBe(true);
    if (result.isRight()) {
      expect(result.value.data).toHaveLength(2);
    }
  });

  it('should filter orders by status', async () => {
    const clientId = new UniqueEntityID();

    const completedOrder = makeOrder({ clientId, status: 'FINISHED' });
    const pendingOrder = makeOrder({ clientId, status: 'PENDING' });

    inMemoryOrdersRepository.items.push(completedOrder, pendingOrder);

    const result = await sut.execute({
      clientId: clientId.toString(),
      filter: { status: 'FINISHED' },
    });

    expect(result.isRight()).toBe(true);
    if (result.isRight()) {
      expect(result.value.data).toHaveLength(1);
      expect(result.value.data[0].get('status')).toBe('FINISHED');
    }
  });

  it('should paginate results correctly', async () => {
    const clientId = new UniqueEntityID();

    for (let i = 0; i < 25; i++) {
      inMemoryOrdersRepository.items.push(makeOrder({ clientId }));
    }

    const result = await sut.execute({
      clientId: clientId.toString(),
      page: 1,
      limit: 10,
    });

    expect(result.isRight()).toBe(true);
    if (result.isRight()) {
      expect(result.value.data).toHaveLength(10);
      expect(result.value.total).toBe(25);
      expect(result.value.page).toBe(1);
      expect(result.value.limit).toBe(10);
    }
  });

  it('should return empty array when client has no orders', async () => {
    const clientId = new UniqueEntityID();

    const result = await sut.execute({
      clientId: clientId.toString(),
    });

    expect(result.isRight()).toBe(true);
    if (result.isRight()) {
      expect(result.value.data).toHaveLength(0);
      expect(result.value.total).toBe(0);
    }
  });

  it('should filter by both clientId and companyId together', async () => {
    const clientId1 = new UniqueEntityID();
    const clientId2 = new UniqueEntityID();
    const companyId = new UniqueEntityID();

    const order1 = makeOrder({ clientId: clientId1, companyId });
    const order2 = makeOrder({ clientId: clientId2, companyId });

    inMemoryOrdersRepository.items.push(order1, order2);

    const result = await sut.execute({
      clientId: clientId1.toString(),
      companyId: companyId.toString(),
    });

    expect(result.isRight()).toBe(true);
    if (result.isRight()) {
      expect(result.value.data).toHaveLength(1);
      expect(result.value.data[0].get('clientId')?.equals(clientId1)).toBe(
        true,
      );
    }
  });
});
