import { InMemoryBansRepository } from 'test/repositories/in-memory-bans-repository';
import { expect, describe, it, beforeEach } from 'vitest';
import { GetBansUseCase } from './get-bans';
import { makeBan } from 'test/factories/make-ban';

let bansRepository: InMemoryBansRepository;
let sut: GetBansUseCase;

describe('Get Bans', () => {
  beforeEach(async () => {
    bansRepository = new InMemoryBansRepository();
    sut = new GetBansUseCase(bansRepository);
  });

  it('should be able to update a ban', async () => {
    const bans = [makeBan(), makeBan(), makeBan()];

    await Promise.all(
      bans.map((ban) => bansRepository.create(ban)),
    );

    const result = await sut.execute();

    if (result.isLeft()) {
      expect(result.isRight()).toBe(true);
      return;
    }

    expect(result.isRight()).toBe(true);
    expect(result.value.data.length).toBe(bans.length);
    expect(result.value.page).toBe(1);
    expect(result.value.total).toBe(bans.length);
  });
});
