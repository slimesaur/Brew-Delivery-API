import { Either, left, right } from '@/core/either';
import { Amount } from '@/core/entities/amount';
import { UniqueEntityID } from '@/core/entities/unique-entity-id';
import { ResourceNotFoundError } from '@/core/errors';
import { ProductTemplate } from '@/domain/enterprise/entities';
import { resolveValue } from '@/utils/resolve-value';
import { Injectable } from '@nestjs/common';

import {
  ProductTemplatesRepository,
  CategoriesRepository,
} from '../../repositories';
import { UploadAttachmentUseCase } from '../attachment';

interface RegisterProductTemplateUseCaseRequest {
  name: string;
  sku?: string;
  ean?: string;
  description?: string | null;
  sequence?: number;
  attachmentId?: string;
  attachment?: {
    fileName: string;
    fileType: string;
    file: Buffer;
  };
  categoryId?: string;
  categoryName?: string;
  subCategoryId?: string;
  subCategoryName?: string;
  standardPrice: number;
  metadata?: Record<string, any>;
}

type RegisterProductTemplateUseCaseResponse = Either<
  ResourceNotFoundError,
  {
    productTemplate: ProductTemplate;
  }
>;

@Injectable()
export class RegisterProductTemplateUseCase {
  constructor(
    private productTemplatesRepository: ProductTemplatesRepository,
    private categoriesRepository: CategoriesRepository,
    private uploadAttachment: UploadAttachmentUseCase,
  ) {}

  async execute({
    name,
    standardPrice,
    attachmentId,
    attachment,
    categoryId,
    categoryName,
    description,
    metadata,
    sequence,
    sku,
    ean,
    subCategoryId,
    subCategoryName,
  }: RegisterProductTemplateUseCaseRequest): Promise<RegisterProductTemplateUseCaseResponse> {
    if (categoryId) {
      const exist = await this.categoriesRepository.findById(categoryId);

      if (!exist) {
        return left(new ResourceNotFoundError('categoryId', categoryId));
      }
    } else if (categoryName) {
      const exist = await this.categoriesRepository.findByName(categoryName);

      if (!exist) {
        return left(new ResourceNotFoundError('categoryId', categoryName));
      }

      categoryId = exist.id.toString();
    } else {
      categoryId = undefined;
    }

    if (subCategoryId) {
      const exist = await this.categoriesRepository.findById(subCategoryId);

      if (!exist) {
        return left(new ResourceNotFoundError('subCategoryId', subCategoryId));
      }
    } else if (subCategoryName) {
      const exist = await this.categoriesRepository.findByName(subCategoryName);

      if (!exist) {
        return left(
          new ResourceNotFoundError('subCategoryId', subCategoryName),
        );
      }

      subCategoryId = exist.id.toString();
    } else {
      subCategoryId = undefined;
    }

    const productTemplate = ProductTemplate.create({
      name,
      sku,
      ean,
      description,
      metadata: metadata || {},
      sequence,
      standardPrice: new Amount({ amount: standardPrice }),
      attachmentId: resolveValue(
        attachmentId,
        undefined,
        (value) => new UniqueEntityID(value),
      ),
      categoryId: resolveValue(
        categoryId,
        undefined,
        (value) => new UniqueEntityID(value),
      ),
      subCategoryId: resolveValue(
        subCategoryId,
        undefined,
        (value) => new UniqueEntityID(value),
      ),
    });

    if (attachment) {
      const result = await this.uploadAttachment.execute({
        attachmentId: productTemplate.get('attachmentId')?.toString(),
        fileName: attachment.fileName,
        fileType: attachment.fileType,
        body: attachment.file,
      });

      if (result.isLeft()) {
        return left(result.value);
      }

      productTemplate.update({
        attachmentId: result.value.attachment.id,
      });
    }

    await this.productTemplatesRepository.create(productTemplate);

    return right({
      productTemplate,
    });
  }
}
