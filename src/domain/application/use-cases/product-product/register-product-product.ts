import { Either, right } from '@/core/either';
import { Amount } from '@/core/entities/amount';
import { UniqueEntityID } from '@/core/entities/unique-entity-id';
import { ProductProduct } from '@/domain/enterprise/entities';
import { Injectable } from '@nestjs/common';

import { ProductProductsRepository } from '../../repositories';

interface RegisterProductProductUseCaseRequest {
  companyId: string;
  productTemplateId: string;
  price: number;
  active?: boolean;
  metadata?: Record<string, any>;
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
    metadata,
  }: RegisterProductProductUseCaseRequest): Promise<RegisterProductProductUseCaseResponse> {
    const productProduct = ProductProduct.create({
      active: active ?? true,
      companyId: new UniqueEntityID(companyId),
      price: new Amount({ amount: price }),
      productTemplateId: new UniqueEntityID(productTemplateId),
      metadata: metadata || {},
    });

    await this.productProductsRepository.create(productProduct);

    return right({
      productProduct,
    });
  }
}
