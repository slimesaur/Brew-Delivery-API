import { Either, right } from '@/core/either';
import { Amount } from '@/core/entities/amount';
import { UniqueEntityID } from '@/core/entities/unique-entity-id';
import { ProductTemplate } from '@/domain/enterprise/entities';
import { Injectable } from '@nestjs/common';

import { ProductTemplatesRepository } from '../../repositories';

interface RegisterProductTemplateUseCaseRequest {
  name: string;
  sku?: string;
  description?: string;
  sequence?: number;
  attachmentId?: string;
  categoryId?: string;
  subCategoryId?: string;
  standardPrice: number;
  metadata?: Record<string, any>;
}

type RegisterProductTemplateUseCaseResponse = Either<
  null,
  {
    productTemplate: ProductTemplate;
  }
>;

@Injectable()
export class RegisterProductTemplateUseCase {
  constructor(private productTemplatesRepository: ProductTemplatesRepository) {}

  async execute({
    name,
    standardPrice,
    attachmentId,
    categoryId,
    description,
    metadata,
    sequence,
    sku,
    subCategoryId,
  }: RegisterProductTemplateUseCaseRequest): Promise<RegisterProductTemplateUseCaseResponse> {
    const productTemplate = ProductTemplate.create({
      name,
      sku,
      description,
      metadata: metadata || {},
      sequence,
      standardPrice: new Amount({ amount: standardPrice }),
      attachmentId: attachmentId ? new UniqueEntityID(attachmentId) : undefined,
      categoryId: categoryId ? new UniqueEntityID(categoryId) : undefined,
      subCategoryId: subCategoryId
        ? new UniqueEntityID(subCategoryId)
        : undefined,
    });

    await this.productTemplatesRepository.create(productTemplate);

    return right({
      productTemplate,
    });
  }
}
