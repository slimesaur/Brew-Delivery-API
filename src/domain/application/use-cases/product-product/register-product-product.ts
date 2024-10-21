import { Injectable } from '@nestjs/common';

import { Either, right } from '@/core/either';
import { ProductProduct } from '@/domain/enterprise/entities';

import { ProductProductsRepository } from '../../repositories';
import { UniqueEntityID } from '@/core/entities/unique-entity-id';
import { Amount } from '@/core/entities/amount';

interface RegisterProductProductUseCaseRequest {
  companyId: string;
  productTemplateId: string;
  price: number;
  active?: boolean;
}

type RegisterProductProductUseCaseResponse = Either<
  null,
  {
    productProduct: ProductProduct;
  }
>;

@Injectable()
export class RegisterProductProductUseCase {
  constructor(private productProductsRepository: ProductProductsRepository) {}

  async execute({
    companyId,
    price,
    productTemplateId,
    active,
  }: RegisterProductProductUseCaseRequest): Promise<RegisterProductProductUseCaseResponse> {
    const productProduct = ProductProduct.create({
      active: active ?? true,
      companyId: new UniqueEntityID(companyId),
      price: new Amount({ amount: price }),
      productTemplateId: new UniqueEntityID(productTemplateId),
    });

    await this.productProductsRepository.create(productProduct);

    return right({
      productProduct,
    });
  }
}
