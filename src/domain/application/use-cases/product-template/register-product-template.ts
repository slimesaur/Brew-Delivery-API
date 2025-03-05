import { Either, left, right } from '@/core/either';
import { Amount } from '@/core/entities/amount';
import { UniqueEntityID } from '@/core/entities/unique-entity-id';
import { ResourceNotFoundError } from '@/core/errors';
import { ProductTemplate } from '@/domain/enterprise/entities';
import { resolveValue } from '@/utils/resolve-value';
import { Injectable } from '@nestjs/common';

import { ProductTemplatesRepository } from '../../repositories';
import { UploadAttachmentUseCase } from '../attachment';

interface RegisterProductTemplateUseCaseRequest {
  name: string;
  sku?: string;
  description?: string | null;
  sequence?: number;
  attachmentId?: string;
  attachment?: {
    fileName: string;
    fileType: string;
    file: Buffer;
  };
  categoryId?: string;
  subCategoryId?: string;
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
    private uploadAttachment: UploadAttachmentUseCase,
  ) {}

  async execute({
    name,
    standardPrice,
    attachmentId,
    attachment,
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

    await this.productTemplatesRepository.create(productTemplate);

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

    return right({
      productTemplate,
    });
  }
}
