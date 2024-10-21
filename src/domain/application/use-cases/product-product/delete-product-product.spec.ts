import { makeProductProduct } from 'test/factories/make-product-product';
import { InMemoryProductProductsRepository } from 'test/repositories/in-memory-product-products-repository';
import { expect, describe, it, beforeEach } from 'vitest';

import { DeleteProductProductUseCase } from './delete-product-product';

let productProductsRepository: InMemoryProductProductsRepository;
let sut: DeleteProductProductUseCase;

describe('Delete ProductProduct', () => {
  beforeEach(async () => {
    productProductsRepository = new InMemoryProductProductsRepository();
    sut = new DeleteProductProductUseCase(productProductsRepository);
  });

  it('should be able to desactive a productProduct', async () => {
    const productProduct = makeProductProduct();

    await productProductsRepository.create(productProduct);

    const result = await sut.execute({
      productProductId: productProduct.id.toValue(),
    });

    if (result.isLeft()) {
      expect(result.isRight()).toBe(true);
      return;
    }

    expect(result.isRight()).toBe(true);
    expect(productProductsRepository.items.length).toBe(0);
  });
});
