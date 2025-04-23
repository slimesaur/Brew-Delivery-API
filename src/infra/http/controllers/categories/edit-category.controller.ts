import { EditCategoryUseCase } from '@/domain/application/use-cases';
import { Roles } from '@/infra/auth/roles';
import { FileDecorator, FileDecorated } from '@/infra/http/decorators';
import { ZodValidationPipe } from '@/infra/http/pipes';
import {
  Controller,
  HttpCode,
  Param,
  Body,
  Patch,
  UseInterceptors,
} from '@nestjs/common';
import { AnyFilesInterceptor } from '@nestjs/platform-express';
import { z } from 'zod';

const bodySchema = z.object({
  name: z.string(),
  description: z.string().optional().nullable(),
  sequence: z.coerce.number().optional(),
  parent_id: z.string().optional().nullable(),
  image_id: z.string().nullable().optional(),
  selected_image_id: z.string().nullable().optional(),
});

const bodyValidationPipe = new ZodValidationPipe(bodySchema);

type BodySchema = z.infer<typeof bodySchema>;

@Controller('/categories/:id')
@Roles(['admin'])
export class EditCategoryController {
  constructor(private useCase: EditCategoryUseCase) {}

  @Patch()
  @HttpCode(200)
  @UseInterceptors(AnyFilesInterceptor())
  async handle(
    @Body(bodyValidationPipe) body: BodySchema,
    @Param('id') id: string,
    @FileDecorator({
      image: { maxSize: 1024 * 1024 * 2, fileType: '.(png|jpg|jpeg)' },
      selected_image: { maxSize: 1024 * 1024 * 2, fileType: '.(png|jpg|jpeg)' },
    })
    { image, selected_image }: FileDecorated<'image' | 'selected_image'>,
  ) {
    const {
      name,
      description,
      sequence,
      image_id,
      parent_id,
      selected_image_id,
    } = body;

    const response = await this.useCase.execute({
      categoryId: id,
      name,
      description,
      sequence,
      imageId: image_id,
      parentId: parent_id,
      selectedImageId: selected_image_id,
      image,
      selectedImage: selected_image,
    });

    if (response.isLeft()) {
      throw response.value;
    }

    return response.value.category;
  }
}
