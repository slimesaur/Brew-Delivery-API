import { UniqueEntityID } from '@/core/entities/unique-entity-id';
import { ResourceNotFoundError } from '@/core/errors';
import { makeProductProduct } from 'test/factories/make-product-product';
import { InMemoryProductProductsRepository } from 'test/repositories/in-memory-product-products-repository';
import { expect, describe, it, beforeEach } from 'vitest';

import { EditProductProductUseCase } from './edit-product-product';

let productProductsRepository: InMemoryProductProductsRepository;
let sut: EditProductProductUseCase;

describe('Edit ProductProduct', () => {
  beforeEach(async () => {
    productProductsRepository = new InMemoryProductProductsRepository();
    sut = new EditProductProductUseCase(productProductsRepository);
  });

  it('should be able to update a productProduct', async () => {
    const productProduct = makeProductProduct();

    await productProductsRepository.create(productProduct);

    const active = !productProduct.props.active;

    const result = await sut.execute({
      productProductId: productProduct.id.toValue(),
      active,
    });

    if (result.isLeft()) {
      expect(result.isRight()).toBe(true);
      return;
    }

    expect(result.isRight()).toBe(true);
    expect(result.value?.productProduct?.props.active).toBe(active);
  });

  it('should not be able to update a productProduct with a productProduct not found', async () => {
    const productProduct = makeProductProduct();

    await productProductsRepository.create(productProduct);

    const result = await sut.execute({
      productProductId: new UniqueEntityID().toValue(),
      active: !productProduct.props.active,
    });

    if (result.isRight()) {
      expect(result.isLeft()).toBe(true);
      return;
    }

    expect(result.isLeft()).toBe(true);
    expect(result.value).toBeInstanceOf(ResourceNotFoundError);
  });
});
