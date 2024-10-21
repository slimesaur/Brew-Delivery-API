import { makeCategory } from 'test/factories/make-category';
import { InMemoryCategoriesRepository } from 'test/repositories/in-memory-categories-repository';

import { RegisterCategoryUseCase } from './register-category';

let inMemoryCategoriesRepository: InMemoryCategoriesRepository;

let sut: RegisterCategoryUseCase;

describe('Register Category', () => {
  beforeEach(() => {
    inMemoryCategoriesRepository = new InMemoryCategoriesRepository();

    sut = new RegisterCategoryUseCase(inMemoryCategoriesRepository);
  });

  it('should be able to register a new category', async () => {
    const category = makeCategory();

    const result = await sut.execute({
      name: category.name,
      attachmentId: category.attachmentId?.toString(),
      parentId: category.parentId?.toString(),
      description: category.description ?? undefined,
      sequence: category.sequence ?? undefined,
    });

    expect(result.isRight()).toBe(true);
    expect(result.value).toEqual({
      category: inMemoryCategoriesRepository.items[0],
    });
  });
});
