import { Either, left, right } from '@/core/either';
import { Amount } from '@/core/entities/amount';
import { ResourceNotFoundError } from '@/core/errors';
import { ProductProduct } from '@/domain/enterprise/entities';
import { Injectable } from '@nestjs/common';

import { ProductProductsRepository } from '../../repositories';

interface EditProductProductUseCaseRequest {
  productProductId: string;
  price?: number;
  active?: boolean;
  metadata?: Record<string, any>;
}

type EditProductProductUseCaseResponse = Either<
  ResourceNotFoundError,
  {
    productProduct: ProductProduct;
  }
>;

@Injectable()
export class EditProductProductUseCase {
  constructor(private productProductsRepository: ProductProductsRepository) {}

  async execute({
    productProductId,
    active,
    price,
    metadata,
  }: EditProductProductUseCaseRequest): Promise<EditProductProductUseCaseResponse> {
    const productProduct =
      await this.productProductsRepository.findById(productProductId);

    if (!productProduct) {
      return left(new ResourceNotFoundError('id', productProductId));
    }

    productProduct.update({
      active: active ?? productProduct.props.active,
      price: price ? new Amount({ amount: price }) : productProduct.props.price,
      metadata: metadata || {},
    });

    await this.productProductsRepository.save(productProduct);

    return right({
      productProduct,
    });
  }
}
