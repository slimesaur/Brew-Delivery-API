import { Injectable } from '@nestjs/common';

import { Either, left, right } from '@/core/either';
import { ProductProduct } from '@/domain/enterprise/entities';

import { ProductProductsRepository } from '../../repositories';

import { ResourceNotFoundError } from '@/core/errors';

interface ToggleProductProductUseCaseRequest {
  productProductId: string;
}

type ToggleProductProductUseCaseResponse = Either<
  ResourceNotFoundError,
  {
    productProduct: ProductProduct;
  }
>;

@Injectable()
export class ToggleProductProductUseCase {
  constructor(private productProductsRepository: ProductProductsRepository) {}

  async execute({
    productProductId,
  }: ToggleProductProductUseCaseRequest): Promise<ToggleProductProductUseCaseResponse> {
    const productProduct =
      await this.productProductsRepository.findById(productProductId);

    if (!productProduct) {
      return left(new ResourceNotFoundError('id', productProductId));
    }

    productProduct.toggle();

    await this.productProductsRepository.save(productProduct);

    return right({
      productProduct,
    });
  }
}
