import { UniqueEntityID } from '@/core/entities/unique-entity-id';
import {
  ResourceNotFoundError,
  UserWithoutPermissionError,
} from '@/core/errors';
import { makeFreight } from 'test/factories/make-freight';
import { makeUser } from 'test/factories/make-user';
import { InMemoryFreightsRepository } from 'test/repositories/in-memory-freights-repository';
import { InMemoryUsersRepository } from 'test/repositories/in-memory-users-repository';
import { expect, describe, it, beforeEach } from 'vitest';

import { EditFreightUseCase } from './edit-freight';

let freightsRepository: InMemoryFreightsRepository;
let inMemoryUsersRepository: InMemoryUsersRepository;

let sut: EditFreightUseCase;

describe('Edit Freight', () => {
  beforeEach(async () => {
    freightsRepository = new InMemoryFreightsRepository();
    inMemoryUsersRepository = new InMemoryUsersRepository();
    sut = new EditFreightUseCase(freightsRepository, inMemoryUsersRepository);
  });

  it('should be able to update a freight', async () => {
    const user = makeUser({ isAdmin: true });
    inMemoryUsersRepository.items.push(user);

    const freight = makeFreight();

    freightsRepository.items.push(freight);

    const baseValue = freight.props.baseValue.add(1);

    const result = await sut.execute({
      freightId: freight.id.toValue(),
      baseValue: baseValue.float,
      updatedBy: user.id.toString(),
    });

    if (result.isLeft()) {
      expect(result.isRight()).toBe(true);
      return;
    }

    expect(result.isRight()).toBe(true);
    expect(result.value?.freight?.props.baseValue.float).toBe(baseValue.float);
  });

  it('should not be able to update a freight with a freight not found', async () => {
    const user = makeUser({ isAdmin: true });
    inMemoryUsersRepository.items.push(user);

    const freight = makeFreight();

    freightsRepository.items.push(freight);
    const baseValue = freight.props.baseValue.add(1);

    const result = await sut.execute({
      freightId: new UniqueEntityID().toValue(),
      baseValue: baseValue.float,
      updatedBy: user.id.toString(),
    });

    if (result.isRight()) {
      expect(result.isLeft()).toBe(true);
      return;
    }

    expect(result.isLeft()).toBe(true);
    expect(result.value).toBeInstanceOf(ResourceNotFoundError);
  });

  it('should not be able to update a freight with a user not found', async () => {
    const freight = makeFreight();

    freightsRepository.items.push(freight);
    const baseValue = freight.props.baseValue.add(1);

    const result = await sut.execute({
      freightId: freight.id.toValue(),
      baseValue: baseValue.float,
      updatedBy: new UniqueEntityID().toValue(),
    });

    if (result.isRight()) {
      expect(result.isLeft()).toBe(true);
      return;
    }

    expect(result.isLeft()).toBe(true);
    expect(result.value).toBeInstanceOf(ResourceNotFoundError);
  });

  it('should not be able to update a freight with a user without permission', async () => {
    const user = makeUser({ isAdmin: false });
    inMemoryUsersRepository.items.push(user);

    const freight = makeFreight();

    freightsRepository.items.push(freight);

    const baseValue = freight.props.baseValue.add(1);

    const result = await sut.execute({
      freightId: freight.id.toValue(),
      baseValue: baseValue.float,
      updatedBy: user.id.toString(),
    });

    if (result.isRight()) {
      expect(result.isLeft()).toBe(true);
      return;
    }

    expect(result.isLeft()).toBe(true);
    expect(result.value).toBeInstanceOf(UserWithoutPermissionError);
  });

  it('should be able to update a freight with a employee user', async () => {
    const user = makeUser({ isAdmin: false, companyId: new UniqueEntityID() });
    inMemoryUsersRepository.items.push(user);

    const freight = makeFreight({ companyId: user.companyId });

    freightsRepository.items.push(freight);

    const baseValue = freight.props.baseValue.add(1);

    const result = await sut.execute({
      freightId: freight.id.toValue(),
      baseValue: baseValue.float,
      updatedBy: user.id.toString(),
    });

    if (result.isLeft()) {
      expect(result.isRight()).toBe(true);
      return;
    }

    expect(result.isRight()).toBe(true);
    expect(result.value?.freight?.props.baseValue.float).toBe(baseValue.float);
  });
});
