import { ResourceNotFoundError } from '@/core/errors';
import { makeBan } from 'test/factories/make-ban';
import { InMemoryBansRepository } from 'test/repositories/in-memory-bans-repository';
import { expect, describe, it, beforeEach } from 'vitest';

import { DeleteBanUseCase } from './delete-ban';

let bansRepository: InMemoryBansRepository;
let sut: DeleteBanUseCase;

describe('Delete Ban', () => {
  beforeEach(async () => {
    bansRepository = new InMemoryBansRepository();
    sut = new DeleteBanUseCase(bansRepository);
  });

  it('should be able to delete a ban', async () => {
    const ban = makeBan();

    await bansRepository.create(ban);

    const result = await sut.execute({
      banId: ban.id.toValue(),
    });

    if (result.isLeft()) {
      expect(result.isRight()).toBe(true);
      return;
    }

    expect(result.isRight()).toBe(true);
  });

  it('should be able to delete a ban by value', async () => {
    const ban = makeBan();

    await bansRepository.create(ban);

    const result = await sut.execute({
      banValue: ban.props.value,
    });

    if (result.isLeft()) {
      expect(result.isRight()).toBe(true);
      return;
    }

    expect(result.isRight()).toBe(true);
  });

  it('should not be able to delete a ban that does not exist by value', async () => {
    const ban = makeBan();

    await bansRepository.create(ban);

    const result = await sut.execute({
      banValue: 'non-existing-value',
    });

    if (result.isRight()) {
      expect(result.isLeft()).toBe(true);
      return;
    }

    expect(result.isLeft()).toBe(true);
    expect(result.value).toBeInstanceOf(ResourceNotFoundError);
  });

  it('should not be able to delete a ban that does not exist', async () => {
    const ban = makeBan();

    await bansRepository.create(ban);

    await sut.execute({
      banId: ban.id.toValue(),
    });

    const result = await sut.execute({
      banId: ban.id.toValue(),
    });

    if (result.isRight()) {
      expect(result.isLeft()).toBe(true);
      return;
    }

    expect(result.isLeft()).toBe(true);
    expect(result.value).toBeInstanceOf(ResourceNotFoundError);
  });

  it('should not be able to delete a ban without id or value', async () => {
    const result = await sut.execute({});

    if (result.isRight()) {
      expect(result.isLeft()).toBe(true);
      return;
    }

    expect(result.isLeft()).toBe(true);
    expect(result.value).toBeInstanceOf(ResourceNotFoundError);
  });
});
