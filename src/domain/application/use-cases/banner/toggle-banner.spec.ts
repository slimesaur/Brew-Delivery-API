import { makeBanner } from 'test/factories/make-banner';
import { InMemoryBannersRepository } from 'test/repositories/in-memory-banners-repository';
import { expect, describe, it, beforeEach } from 'vitest';

import { ToggleBannerUseCase } from './toggle-banner';

let bannersRepository: InMemoryBannersRepository;
let sut: ToggleBannerUseCase;

describe('Toggle Banner', () => {
  beforeEach(async () => {
    bannersRepository = new InMemoryBannersRepository();
    sut = new ToggleBannerUseCase(bannersRepository);
  });

  it('should be able to desactive a banner', async () => {
    const banner = makeBanner();

    await bannersRepository.create(banner);

    const result = await sut.execute({
      bannerId: banner.id.toValue(),
    });

    if (result.isLeft()) {
      expect(result.isRight()).toBe(true);
      return;
    }

    expect(result.isRight()).toBe(true);
    expect(bannersRepository.items[0].props.deletedAt).not.toBeNull();
  });

  it('should be able to active a banner', async () => {
    const banner = makeBanner();

    await bannersRepository.create(banner);

    await sut.execute({
      bannerId: banner.id.toString(),
    });

    const result = await sut.execute({
      bannerId: banner.id.toString(),
    });

    if (result.isLeft()) {
      expect(result.isRight()).toBe(true);
      return;
    }

    expect(result.isRight()).toBe(true);
    expect(result.value.banner.props.deletedAt).toBeNull();
  });
});
