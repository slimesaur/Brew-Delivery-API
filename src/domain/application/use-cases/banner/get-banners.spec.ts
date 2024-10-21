import { makeBanner } from 'test/factories/make-banner';
import { InMemoryBannersRepository } from 'test/repositories/in-memory-banners-repository';
import { expect, describe, it, beforeEach } from 'vitest';

import { GetBannersUseCase } from './get-banners';

let bannersRepository: InMemoryBannersRepository;
let sut: GetBannersUseCase;

describe('Get Banners', () => {
  beforeEach(async () => {
    bannersRepository = new InMemoryBannersRepository();
    sut = new GetBannersUseCase(bannersRepository);
  });

  it('should be able to update a banner', async () => {
    const banners = [makeBanner(), makeBanner(), makeBanner()];

    await Promise.all(
      banners.map((banner) => bannersRepository.create(banner)),
    );

    const result = await sut.execute();

    if (result.isLeft()) {
      expect(result.isRight()).toBe(true);
      return;
    }

    expect(result.isRight()).toBe(true);
    expect(result.value.data.length).toBe(banners.length);
    expect(result.value.page).toBe(1);
    expect(result.value.total).toBe(banners.length);
  });
});
