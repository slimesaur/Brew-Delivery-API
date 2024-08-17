import { InMemoryBannersRepository } from 'test/repositories/in-memory-banners-repository';
import { expect, describe, it, beforeEach } from 'vitest';
import { EditBannerUseCase } from './edit-banner';
import { makeBanner } from 'test/factories/make-banner';

let bannersRepository: InMemoryBannersRepository;
let sut: EditBannerUseCase;

describe('Edit Banner', () => {
  beforeEach(async () => {
    bannersRepository = new InMemoryBannersRepository();
    sut = new EditBannerUseCase(bannersRepository);
  });

  it('should be able to update a banner', async () => {
    const banner = makeBanner();

    await bannersRepository.create(banner);

    const name = banner.props.name + ' updated';

    const result = await sut.execute({
      bannerId: banner.id.toValue(),
      name,
    });

    if (result.isLeft()) {
      expect(result.isRight()).toBe(true);
      return;
    }

    expect(result.isRight()).toBe(true);
    expect(result.value?.banner?.props.name).toBe(name);
  });
});
