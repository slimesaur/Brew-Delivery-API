import { Either, left, right } from '@/core/either';
import { UniqueEntityID } from '@/core/entities/unique-entity-id';
import { ResourceNotFoundError } from '@/core/errors';
import { Category } from '@/domain/enterprise/entities';
import { resolveValue } from '@/utils/resolve-value';
import { Injectable } from '@nestjs/common';

import { CategoriesRepository } from '../../repositories';
import { UploadAttachmentUseCase } from '../attachment';

interface RegisterCategoryUseCaseRequest {
  name: string;
  description?: string;
  sequence?: number;
  parentId?: string;
  parentName?: string;
  imageId?: string;
  image?: {
    fileName: string;
    fileType: string;
    file: Buffer;
  };
  selectedImageId?: string;
  selectedImage?: {
    fileName: string;
    fileType: string;
    file: Buffer;
  };
}

type RegisterCategoryUseCaseResponse = Either<
  ResourceNotFoundError,
  {
    category: Category;
  }
>;

@Injectable()
export class RegisterCategoryUseCase {
  constructor(
    private categoriesRepository: CategoriesRepository,
    private uploadAttachment: UploadAttachmentUseCase,
  ) {}

  async execute({
    name,
    description,
    sequence,
    imageId,
    selectedImageId,
    parentId,
    parentName,
    image,
    selectedImage,
  }: RegisterCategoryUseCaseRequest): Promise<RegisterCategoryUseCaseResponse> {
    if (parentId) {
      const exist = await this.categoriesRepository.findById(parentId);

      if (!exist) {
        return left(new ResourceNotFoundError('parentId', parentId));
      }
    } else if (parentName) {
      const exist = await this.categoriesRepository.findByName(parentName);

      if (!exist) {
        return left(new ResourceNotFoundError('parentId', parentName));
      }

      parentId = exist.id.toString();
    }

    const category = Category.create({
      name,
      description,
      sequence,
      imageId: resolveValue(
        imageId,
        undefined,
        (value) => new UniqueEntityID(value),
      ),
      selectedImageId: resolveValue(
        selectedImageId,
        undefined,
        (value) => new UniqueEntityID(value),
      ),
      parentId: resolveValue(
        parentId,
        undefined,
        (value) => new UniqueEntityID(value),
      ),
    });

    if (image) {
      const attachment = await this.uploadAttachment.execute({
        attachmentId: category.get('imageId')?.toString(),
        fileName: image.fileName,
        fileType: image.fileType,
        body: image.file,
      });

      if (attachment.isLeft()) {
        return left(attachment.value);
      }

      category.update({
        imageId: attachment.value.attachment.id,
      });
    }

    if (selectedImage) {
      const attachment = await this.uploadAttachment.execute({
        attachmentId: category.get('selectedImageId')?.toString(),
        fileName: selectedImage.fileName,
        fileType: selectedImage.fileType,
        body: selectedImage.file,
      });

      if (attachment.isLeft()) {
        return left(attachment.value);
      }

      category.update({
        selectedImageId: attachment.value.attachment.id,
      });
    }

    await this.categoriesRepository.create(category);

    return right({
      category,
    });
  }
}
