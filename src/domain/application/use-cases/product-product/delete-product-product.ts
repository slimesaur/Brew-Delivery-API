import { Either, left, right } from '@/core/either';
import { ResourceNotFoundError } from '@/core/errors';
import { ProductProduct } from '@/domain/enterprise/entities';
import { Injectable } from '@nestjs/common';

import { ProductProductsRepository } from '../../repositories';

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
