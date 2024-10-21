import { Injectable } from '@nestjs/common';

import { Either, left, right } from '@/core/either';
import { ProductProduct } from '@/domain/enterprise/entities';

import { ProductProductsRepository } from '../../repositories';

import { ResourceNotFoundError } from '@/core/errors';
import { Amount } from '@/core/entities/amount';

interface EditProductProductUseCaseRequest {
  productProductId: string;
  price?: number;
  active?: boolean;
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
  }: EditProductProductUseCaseRequest): Promise<EditProductProductUseCaseResponse> {
    const productProduct =
      await this.productProductsRepository.findById(productProductId);

    if (!productProduct) {
      return left(new ResourceNotFoundError('id', productProductId));
    }

    productProduct.update({
      active: active ?? productProduct.props.active,
      price: price ? new Amount({ amount: price }) : productProduct.props.price,
    });

    await this.productProductsRepository.save(productProduct);

    return right({
      productProduct,
    });
  }
}
