import { makeProductProduct } from 'test/factories/make-product-product';
import { InMemoryProductProductsRepository } from 'test/repositories/in-memory-product-products-repository';
import { expect, describe, it, beforeEach } from 'vitest';

import { ToggleProductProductUseCase } from './toggle-product-product';

let productProductsRepository: InMemoryProductProductsRepository;
let sut: ToggleProductProductUseCase;

describe('Toggle ProductProduct', () => {
  beforeEach(async () => {
    productProductsRepository = new InMemoryProductProductsRepository();
    sut = new ToggleProductProductUseCase(productProductsRepository);
  });

  it('should be able to desactive a productProduct', async () => {
    const productProduct = makeProductProduct({ active: true });

    await productProductsRepository.create(productProduct);

    const result = await sut.execute({
      productProductId: productProduct.id.toValue(),
    });

    if (result.isLeft()) {
      expect(result.isRight()).toBe(true);
      return;
    }

    expect(result.isRight()).toBe(true);
    expect(result.value.productProduct.props.active).toBe(false);
  });

  it('should be able to active a productProduct', async () => {
    const productProduct = makeProductProduct({ active: true });

    await productProductsRepository.create(productProduct);

    await sut.execute({
      productProductId: productProduct.id.toValue(),
    });

    const result = await sut.execute({
      productProductId: productProduct.id.toValue(),
    });

    if (result.isLeft()) {
      expect(result.isRight()).toBe(true);
      return;
    }

    expect(result.isRight()).toBe(true);
    expect(result.value.productProduct.props.active).toEqual(true);
  });
});
