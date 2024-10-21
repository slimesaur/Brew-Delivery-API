import { makeProductProduct } from 'test/factories/make-product-product';
import { InMemoryProductProductsRepository } from 'test/repositories/in-memory-product-products-repository';

import { RegisterProductProductUseCase } from './register-product-product';

let inMemoryProductProductsRepository: InMemoryProductProductsRepository;

let sut: RegisterProductProductUseCase;

describe('Register ProductProduct', () => {
  beforeEach(() => {
    inMemoryProductProductsRepository = new InMemoryProductProductsRepository();

    sut = new RegisterProductProductUseCase(inMemoryProductProductsRepository);
  });

  it('should be able to register a new productProduct', async () => {
    const productProduct = makeProductProduct();

    const result = await sut.execute({
      companyId: productProduct.props.companyId.toString(),
      productTemplateId: productProduct.props.productTemplateId.toString(),
      price: productProduct.props.price.float,
      active: productProduct.props.active,
    });

    expect(result.isRight()).toBe(true);
    expect(result.value).toEqual({
      productProduct: inMemoryProductProductsRepository.items[0],
    });
  });
});
