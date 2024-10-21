import { Injectable } from '@nestjs/common';

import { Either, left, right } from '@/core/either';
import { ProductTemplate } from '@/domain/enterprise/entities';

import { ProductTemplatesRepository } from '../../repositories';

import { ResourceNotFoundError } from '@/core/errors';

interface ToggleProductTemplateUseCaseRequest {
  productTemplateId: string;
}

type ToggleProductTemplateUseCaseResponse = Either<
  ResourceNotFoundError,
  {
    productTemplate: ProductTemplate;
  }
>;

@Injectable()
export class ToggleProductTemplateUseCase {
  constructor(private productTemplatesRepository: ProductTemplatesRepository) {}

  async execute({
    productTemplateId,
  }: ToggleProductTemplateUseCaseRequest): Promise<ToggleProductTemplateUseCaseResponse> {
    const productTemplate =
      await this.productTemplatesRepository.findById(productTemplateId);

    if (!productTemplate) {
      return left(new ResourceNotFoundError('id', productTemplateId));
    }

    productTemplate.toggle();

    await this.productTemplatesRepository.save(productTemplate);

    return right({
      productTemplate,
    });
  }
}
