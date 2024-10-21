import { makeBanner } from 'test/factories/make-banner';
import { InMemoryBannersRepository } from 'test/repositories/in-memory-banners-repository';

import { RegisterBannerUseCase } from './register-banner';

let inMemoryBannersRepository: InMemoryBannersRepository;

let sut: RegisterBannerUseCase;

describe('Register Banner', () => {
  beforeEach(() => {
    inMemoryBannersRepository = new InMemoryBannersRepository();

    sut = new RegisterBannerUseCase(inMemoryBannersRepository);
  });

  it('should be able to register a new banner', async () => {
    const banner = makeBanner();

    const result = await sut.execute({
      name: banner.name,
      attachmentId: banner.attachmentId?.toString(),
      parentId: banner.parentId?.toString(),
      description: banner.description ?? undefined,
      sequence: banner.sequence ?? undefined,
    });

    expect(result.isRight()).toBe(true);
    expect(result.value).toEqual({
      banner: inMemoryBannersRepository.items[0],
    });
  });
});
