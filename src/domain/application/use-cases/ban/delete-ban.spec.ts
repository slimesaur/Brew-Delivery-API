import { InMemoryBansRepository } from 'test/repositories/in-memory-bans-repository';
import { expect, describe, it, beforeEach } from 'vitest';
import { DeleteBanUseCase } from './delete-ban';
import { makeBan } from 'test/factories/make-ban';

let bansRepository: InMemoryBansRepository;
let sut: DeleteBanUseCase;

describe('Delete Ban', () => {
  beforeEach(async () => {
    bansRepository = new InMemoryBansRepository();
    sut = new DeleteBanUseCase(bansRepository);
  });

  it('should be able to desactive a ban', async () => {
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

  it('should be able to active a ban', async () => {
    const ban = makeBan();

    await bansRepository.create(ban);

    await sut.execute({
      banId: ban.id.toValue(),
    });

    const result = await sut.execute({
      banId: ban.id.toValue(),
    });

    if (result.isLeft()) {
      expect(result.isRight()).toBe(true);
      return;
    }

    expect(result.isRight()).toBe(true);
  });
});
