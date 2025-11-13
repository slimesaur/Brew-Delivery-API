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
import {
  DeleteAttachmentUseCase,
  UploadAttachmentUseCase,
} from '../attachment';

interface EditProductTemplateUseCaseRequest {
  productTemplateId: string;
  name?: string;
  sku?: string;
  ean?: string;
  description?: string | null;
  sequence?: number;
  standardPrice?: number;
  categoryId?: string | null;
  categoryName?: string;
  subCategoryId?: string | null;
  subCategoryName?: string;
  metadata?: Record<string, any>;
  attachmentId?: null | string;
  attachment?: {
    fileName: string;
    fileType: string;
    file: Buffer;
  };
}

type EditProductTemplateUseCaseResponse = Either<
  ResourceNotFoundError,
  {
    productTemplate: ProductTemplate;
  }
>;

@Injectable()
export class EditProductTemplateUseCase {
  constructor(
    private productTemplatesRepository: ProductTemplatesRepository,
    private categoriesRepository: CategoriesRepository,
    private uploadAttachment: UploadAttachmentUseCase,
    private deleteAttachment: DeleteAttachmentUseCase,
  ) {}

  async execute({
    productTemplateId,
    name,
    sequence,
    attachment,
    attachmentId,
    categoryId,
    categoryName,
    description,
    metadata,
    sku,
    ean,
    standardPrice,
    subCategoryId,
    subCategoryName,
  }: EditProductTemplateUseCaseRequest): Promise<EditProductTemplateUseCaseResponse> {
    const productTemplate =
      await this.productTemplatesRepository.findById(productTemplateId);

    if (!productTemplate) {
      return left(new ResourceNotFoundError('id', productTemplateId));
    }

    // Resolve category ID from name if provided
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
      categoryId = productTemplate.get('categoryId')?.toString();
    }

    // Resolve subcategory ID from name if provided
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
      subCategoryId = productTemplate.get('subCategoryId')?.toString();
    }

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
    } else if (typeof attachmentId !== 'undefined') {
      const currentAttachment = productTemplate.get('attachmentId');

      if (currentAttachment) {
        await this.deleteAttachment.execute({
          attachmentId: currentAttachment.toString(),
        });
      }
      productTemplate.update({
        attachmentId: null,
      });
    }

    productTemplate.update({
      name,
      sku,
      ean,
      description,
      metadata: metadata || {},
      sequence,
      standardPrice: resolveValue(
        standardPrice,
        productTemplate.get('standardPrice'),
        (value) => new Amount({ amount: value }),
      ) as Amount,
      categoryId: resolveValue(
        categoryId,
        productTemplate.get('categoryId'),
        (value) => new UniqueEntityID(value),
      ),
      subCategoryId: resolveValue(
        subCategoryId,
        productTemplate.get('subCategoryId'),
        (value) => new UniqueEntityID(value),
      ),
    });

    await this.productTemplatesRepository.save(productTemplate);

    return right({
      productTemplate,
    });
  }
}
