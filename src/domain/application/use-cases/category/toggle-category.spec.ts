import { makeCategory } from 'test/factories/make-category';
import { InMemoryCategoriesRepository } from 'test/repositories/in-memory-categories-repository';
import { expect, describe, it, beforeEach } from 'vitest';

import { ToggleCategoryUseCase } from './toggle-category';

let categorysRepository: InMemoryCategoriesRepository;
let sut: ToggleCategoryUseCase;

describe('Toggle Category', () => {
  beforeEach(async () => {
    categorysRepository = new InMemoryCategoriesRepository();
    sut = new ToggleCategoryUseCase(categorysRepository);
  });

  it('should be able to desactive a category', async () => {
    const category = makeCategory();

    await categorysRepository.create(category);

    const result = await sut.execute({
      categoryId: category.id.toValue(),
    });

    if (result.isLeft()) {
      expect(result.isRight()).toBe(true);
      return;
    }

    expect(result.isRight()).toBe(true);
    expect(result.value.category.props.deletedAt).toBeDefined();
  });

  it('should be able to active a category', async () => {
    const category = makeCategory();

    await categorysRepository.create(category);

    await sut.execute({
      categoryId: category.id.toValue(),
    });

    const result = await sut.execute({
      categoryId: category.id.toValue(),
    });

    if (result.isLeft()) {
      expect(result.isRight()).toBe(true);
      return;
    }

    expect(result.isRight()).toBe(true);
    expect(result.value.category.props.deletedAt).toBeNull();
  });
});
