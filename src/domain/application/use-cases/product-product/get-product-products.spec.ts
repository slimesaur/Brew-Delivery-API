import { makeProductProduct } from 'test/factories/make-product-product';
import { InMemoryProductProductsRepository } from 'test/repositories/in-memory-product-products-repository';
import { expect, describe, it, beforeEach } from 'vitest';

import { GetProductProductsUseCase } from './get-product-products';

let productProductsRepository: InMemoryProductProductsRepository;
let sut: GetProductProductsUseCase;

describe('Get ProductProducts', () => {
  beforeEach(async () => {
    productProductsRepository = new InMemoryProductProductsRepository();
    sut = new GetProductProductsUseCase(productProductsRepository);
  });

  it('should be able to update a productProduct', async () => {
    const productProducts = [
      makeProductProduct(),
      makeProductProduct(),
      makeProductProduct(),
    ];

    await Promise.all(
      productProducts.map((productProduct) =>
        productProductsRepository.create(productProduct),
      ),
    );

    const result = await sut.execute();

    if (result.isLeft()) {
      expect(result.isRight()).toBe(true);
      return;
    }

    expect(result.isRight()).toBe(true);
    expect(result.value.data.length).toBe(productProducts.length);
    expect(result.value.page).toBe(1);
    expect(result.value.total).toBe(productProducts.length);
  });
});
