import { makeProductTemplate } from 'test/factories/make-product-template';
import { InMemoryProductTemplatesRepository } from 'test/repositories/in-memory-product-templates-repository';
import { expect, describe, it, beforeEach } from 'vitest';

import { GetProductTemplatesUseCase } from './get-product-templates';

let productTemplatesRepository: InMemoryProductTemplatesRepository;
let sut: GetProductTemplatesUseCase;

describe('Get ProductTemplates', () => {
  beforeEach(async () => {
    productTemplatesRepository = new InMemoryProductTemplatesRepository();
    sut = new GetProductTemplatesUseCase(productTemplatesRepository);
  });

  it('should be able to update a productTemplate', async () => {
    const productTemplates = [
      makeProductTemplate(),
      makeProductTemplate(),
      makeProductTemplate(),
    ];

    await Promise.all(
      productTemplates.map((productTemplate) =>
        productTemplatesRepository.create(productTemplate),
      ),
    );

    const result = await sut.execute();

    if (result.isLeft()) {
      expect(result.isRight()).toBe(true);
      return;
    }

    expect(result.isRight()).toBe(true);
    expect(result.value.data.length).toBe(productTemplates.length);
    expect(result.value.page).toBe(1);
    expect(result.value.total).toBe(productTemplates.length);
  });
});
