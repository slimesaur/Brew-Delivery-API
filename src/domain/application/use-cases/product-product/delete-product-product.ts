import { Injectable } from '@nestjs/common';

import { Either, left, right } from '@/core/either';
import { ProductProduct } from '@/domain/enterprise/entities';

import { ProductProductsRepository } from '../../repositories';

import { ResourceNotFoundError } from '@/core/errors';

interface DeleteProductProductUseCaseRequest {
  productProductId: string;
}

type DeleteProductProductUseCaseResponse = Either<
  ResourceNotFoundError,
  {
    productProduct: ProductProduct;
  }
>;

@Injectable()
export class DeleteProductProductUseCase {
  constructor(private productProductsRepository: ProductProductsRepository) {}

  async execute({
    productProductId,
  }: DeleteProductProductUseCaseRequest): Promise<DeleteProductProductUseCaseResponse> {
    const productProduct =
      await this.productProductsRepository.findById(productProductId);

    if (!productProduct) {
      return left(new ResourceNotFoundError('id', productProductId));
    }

    await this.productProductsRepository.delete(productProduct);

    return right({
      productProduct,
    });
  }
}
