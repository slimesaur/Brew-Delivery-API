import { InMemoryCategoriesRepository } from 'test/repositories/in-memory-categories-repository';
import { expect, describe, it, beforeEach } from 'vitest';
import { EditCategoryUseCase } from './edit-category';
import { makeCategory } from 'test/factories/make-category';

let categorysRepository: InMemoryCategoriesRepository;
let sut: EditCategoryUseCase;

describe('Edit Category', () => {
  beforeEach(async () => {
    categorysRepository = new InMemoryCategoriesRepository();
    sut = new EditCategoryUseCase(categorysRepository);
  });

  it('should be able to update a category', async () => {
    const category = makeCategory();

    await categorysRepository.create(category);

    const name = category.props.name + ' updated';

    const result = await sut.execute({
      categoryId: category.id.toValue(),
      name,
    });

    if (result.isLeft()) {
      expect(result.isRight()).toBe(true);
      return;
    }

    expect(result.isRight()).toBe(true);
    expect(result.value?.category?.props.name).toBe(name);
  });
});
