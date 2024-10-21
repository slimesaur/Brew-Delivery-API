import { makeBan } from 'test/factories/make-ban';
import { InMemoryBansRepository } from 'test/repositories/in-memory-bans-repository';

import { RegisterBanUseCase } from './register-ban';

let inMemoryBansRepository: InMemoryBansRepository;

let sut: RegisterBanUseCase;

describe('Register Ban', () => {
  beforeEach(() => {
    inMemoryBansRepository = new InMemoryBansRepository();

    sut = new RegisterBanUseCase(inMemoryBansRepository);
  });

  it('should be able to register a new ban', async () => {
    const ban = makeBan();

    const result = await sut.execute({
      ...ban.props,
      createdBy: ban.props.createdBy.toString(),
    });

    expect(result.isRight()).toBe(true);
    expect(result.value).toEqual({
      ban: inMemoryBansRepository.items[0],
    });
  });
});
