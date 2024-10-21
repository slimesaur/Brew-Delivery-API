import { Either, left, right } from '@/core/either';
import { ResourceNotFoundError } from '@/core/errors';
import { ProductTemplate } from '@/domain/enterprise/entities';
import { Injectable } from '@nestjs/common';

import { ProductTemplatesRepository } from '../../repositories';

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
