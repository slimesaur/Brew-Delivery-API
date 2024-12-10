import {
  ResourceNotFoundError,
  UserWithoutPermissionError,
} from '@/core/errors';
import { makeFreight } from 'test/factories/make-freight';
import { makeUser } from 'test/factories/make-user';
import { InMemoryFreightsRepository } from 'test/repositories/in-memory-freights-repository';
import { InMemoryUsersRepository } from 'test/repositories/in-memory-users-repository';
import { expect, describe, it, beforeEach } from 'vitest';

import { DeleteFreightUseCase } from './delete-freight';

let freightsRepository: InMemoryFreightsRepository;
let inMemoryUsersRepository: InMemoryUsersRepository;
let sut: DeleteFreightUseCase;

describe('Delete Freight', () => {
  beforeEach(async () => {
    freightsRepository = new InMemoryFreightsRepository();
    inMemoryUsersRepository = new InMemoryUsersRepository();
    sut = new DeleteFreightUseCase(freightsRepository, inMemoryUsersRepository);
  });

  it('should be able to desactive a freight', async () => {
    const freight = makeFreight();
    const user = makeUser({ isAdmin: true });

    inMemoryUsersRepository.items.push(user);

    await freightsRepository.create(freight);

    const result = await sut.execute({
      freightId: freight.id.toValue(),
      userId: user.id.toValue(),
    });

    if (result.isLeft()) {
      expect(result.isRight()).toBe(true);
      return;
    }

    expect(result.isRight()).toBe(true);
    expect(freightsRepository.items.length).toBe(0);
  });

  it('should not be able to desactive a freight if the user is not an admin', async () => {
    const freight = makeFreight();
    const user = makeUser({ isAdmin: false });

    inMemoryUsersRepository.items.push(user);

    await freightsRepository.create(freight);

    const result = await sut.execute({
      freightId: freight.id.toValue(),
      userId: user.id.toValue(),
    });

    expect(result.isLeft()).toBe(true);
    expect(result.value).toBeInstanceOf(UserWithoutPermissionError);
  });

  it('should not be able to desactive a freight if the freight does not exist', async () => {
    const user = makeUser({ isAdmin: true });

    inMemoryUsersRepository.items.push(user);

    const result = await sut.execute({
      freightId: 'invalid-id',
      userId: user.id.toValue(),
    });

    expect(result.isLeft()).toBe(true);
    expect(result.value).toBeInstanceOf(ResourceNotFoundError);
  });

  it('should not be able to desactive a freight if the user does not exist', async () => {
    const freight = makeFreight();

    await freightsRepository.create(freight);

    const result = await sut.execute({
      freightId: freight.id.toValue(),
      userId: 'invalid-id',
    });

    expect(result.isLeft()).toBe(true);
    expect(result.value).toBeInstanceOf(ResourceNotFoundError);
  });

  it('should be able to desactive a freight if user is an employee', async () => {
    const freight = makeFreight();
    const user = makeUser({
      isAdmin: false,
      companyId: freight.props.companyId,
    });

    inMemoryUsersRepository.items.push(user);

    await freightsRepository.create(freight);

    const result = await sut.execute({
      freightId: freight.id.toValue(),
      userId: user.id.toValue(),
    });

    if (result.isLeft()) {
      expect(result.isRight()).toBe(true);
      return;
    }

    expect(result.isRight()).toBe(true);
    expect(freightsRepository.items.length).toBe(0);
  });
});
