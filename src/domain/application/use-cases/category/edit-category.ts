import { Either, left, right } from '@/core/either';
import { UniqueEntityID } from '@/core/entities/unique-entity-id';
import { ResourceNotFoundError } from '@/core/errors';
import { Category } from '@/domain/enterprise/entities';
import { resolveValue } from '@/utils/resolve-value';
import { Injectable } from '@nestjs/common';

import { CategoriesRepository } from '../../repositories';
import {
  DeleteAttachmentUseCase,
  UploadAttachmentUseCase,
} from '../attachment';

interface EditCategoryUseCaseRequest {
  categoryId: string;
  name?: string;
  description?: string | null;
  sequence?: number;
  parentId?: string | null;
  parentName?: string;
  imageId?: null | string;
  image?: {
    fileName: string;
    fileType: string;
    file: Buffer;
  };
  selectedImageId?: null | string;
  selectedImage?: {
    fileName: string;
    fileType: string;
    file: Buffer;
  };
}

type EditCategoryUseCaseResponse = Either<
  ResourceNotFoundError,
  {
    category: Category;
  }
>;

@Injectable()
export class EditCategoryUseCase {
  constructor(
    private categoriesRepository: CategoriesRepository,
    private uploadAttachment: UploadAttachmentUseCase,
    private deleteAttachment: DeleteAttachmentUseCase,
  ) {}

  async execute({
    categoryId,
    name,
    imageId,
    image,
    selectedImageId,
    selectedImage,
    description,
    parentId,
    parentName,
    sequence,
  }: EditCategoryUseCaseRequest): Promise<EditCategoryUseCaseResponse> {
    const category = await this.categoriesRepository.findById(categoryId);

    if (!category) {
      return left(new ResourceNotFoundError('id', categoryId));
    }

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
    } else if (typeof imageId !== 'undefined') {
      const currentImage = category.get('imageId');

      if (currentImage) {
        await this.deleteAttachment.execute({
          attachmentId: currentImage.toString(),
        });
      }
      category.update({
        imageId: null,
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
    } else if (typeof selectedImageId !== 'undefined') {
      const currentselectedImage = category.get('selectedImageId');

      if (currentselectedImage) {
        await this.deleteAttachment.execute({
          attachmentId: currentselectedImage.toString(),
        });
      }
      category.update({
        selectedImageId: null,
      });
    }

    category.update({
      name,
      description,
      sequence,
      parentId: resolveValue(
        parentId,
        category.get('parentId'),
        (value) => new UniqueEntityID(value),
      ),
    });

    await this.categoriesRepository.save(category);

    return right({
      category,
    });
  }
}
