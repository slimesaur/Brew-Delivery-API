import { Injectable } from '@nestjs/common';

import { Either, left, right } from '@/core/either';
import { ProductTemplate } from '@/domain/enterprise/entities';

import { ProductTemplatesRepository } from '../../repositories';

import { ResourceNotFoundError } from '@/core/errors';
import { UniqueEntityID } from '@/core/entities/unique-entity-id';
import {
  DeleteAttachmentUseCase,
  UploadAttachmentUseCase,
} from '../attachment';
import { Amount } from '@/core/entities/amount';

interface EditProductTemplateUseCaseRequest {
  productTemplateId: string;
  name?: string;
  sku?: string;
  description?: string;
  sequence?: number;
  standardPrice?: number;
  categoryId?: string;
  subCategoryId?: string;
  metadata?: Record<string, any>;
  attachmentId?: null;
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
    description,
    metadata,
    sku,
    standardPrice,
    subCategoryId,
  }: EditProductTemplateUseCaseRequest): Promise<EditProductTemplateUseCaseResponse> {
    const productTemplate =
      await this.productTemplatesRepository.findById(productTemplateId);

    if (!productTemplate) {
      return left(new ResourceNotFoundError('id', productTemplateId));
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
      description,
      metadata: metadata || {},
      sequence,
      standardPrice: standardPrice
        ? new Amount({ amount: standardPrice })
        : productTemplate.get('standardPrice'),
      categoryId: categoryId
        ? new UniqueEntityID(categoryId)
        : productTemplate.get('categoryId'),
      subCategoryId: subCategoryId
        ? new UniqueEntityID(subCategoryId)
        : productTemplate.get('subCategoryId'),
    });

    await this.productTemplatesRepository.save(productTemplate);

    return right({
      productTemplate,
    });
  }
}
