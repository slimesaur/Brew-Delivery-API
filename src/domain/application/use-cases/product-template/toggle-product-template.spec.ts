import { makeProductTemplate } from 'test/factories/make-product-template';
import { InMemoryProductTemplatesRepository } from 'test/repositories/in-memory-product-templates-repository';
import { expect, describe, it, beforeEach } from 'vitest';

import { ToggleProductTemplateUseCase } from './toggle-product-template';

let productTemplatesRepository: InMemoryProductTemplatesRepository;
let sut: ToggleProductTemplateUseCase;

describe('Toggle ProductTemplate', () => {
  beforeEach(async () => {
    productTemplatesRepository = new InMemoryProductTemplatesRepository();
    sut = new ToggleProductTemplateUseCase(productTemplatesRepository);
  });

  it('should be able to desactive a productTemplate', async () => {
    const productTemplate = makeProductTemplate();

    await productTemplatesRepository.create(productTemplate);

    const result = await sut.execute({
      productTemplateId: productTemplate.id.toValue(),
    });

    if (result.isLeft()) {
      expect(result.isRight()).toBe(true);
      return;
    }

    expect(result.isRight()).toBe(true);
    expect(result.value.productTemplate.props.deletedAt).toBeDefined();
  });

  it('should be able to active a productTemplate', async () => {
    const productTemplate = makeProductTemplate();

    await productTemplatesRepository.create(productTemplate);

    await sut.execute({
      productTemplateId: productTemplate.id.toValue(),
    });

    const result = await sut.execute({
      productTemplateId: productTemplate.id.toValue(),
    });

    if (result.isLeft()) {
      expect(result.isRight()).toBe(true);
      return;
    }

    expect(result.isRight()).toBe(true);
    expect(result.value.productTemplate.props.deletedAt).toBeNull();
  });
});
