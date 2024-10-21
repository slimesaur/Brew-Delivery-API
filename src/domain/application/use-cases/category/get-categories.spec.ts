import { makeCategory } from 'test/factories/make-category';
import { InMemoryCategoriesRepository } from 'test/repositories/in-memory-categories-repository';
import { expect, describe, it, beforeEach } from 'vitest';

import { GetCategoriesUseCase } from './get-categories';

let categorysRepository: InMemoryCategoriesRepository;
let sut: GetCategoriesUseCase;

describe('Get Categories', () => {
  beforeEach(async () => {
    categorysRepository = new InMemoryCategoriesRepository();
    sut = new GetCategoriesUseCase(categorysRepository);
  });

  it('should be able to update a category', async () => {
    const categories = [makeCategory(), makeCategory(), makeCategory()];

    await Promise.all(
      categories.map((category) => categorysRepository.create(category)),
    );

    const result = await sut.execute();

    if (result.isLeft()) {
      expect(result.isRight()).toBe(true);
      return;
    }

    expect(result.isRight()).toBe(true);
    expect(result.value.data.length).toBe(categories.length);
    expect(result.value.page).toBe(1);
    expect(result.value.total).toBe(categories.length);
  });
});
