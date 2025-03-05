import { RegisterCategoryUseCase } from '@/domain/application/use-cases';
import { Roles } from '@/infra/auth/roles';
import { FileDecorator, FileDecorated } from '@/infra/http/decorators';
import { ZodValidationPipe } from '@/infra/http/pipes';
import { Body, Controller, Post, UseInterceptors } from '@nestjs/common';
import { AnyFilesInterceptor } from '@nestjs/platform-express';
import { z } from 'zod';

const bodySchema = z.object({
  name: z.string(),
  description: z.string().optional(),
  sequence: z.coerce.number().optional(),
  parent_id: z.string().optional(),
  image_id: z.string().optional(),
  selected_image_id: z.string().optional(),
});

const bodyValidationPipe = new ZodValidationPipe(bodySchema);

type BodySchema = z.infer<typeof bodySchema>;

@Controller('/categories')
@Roles(['admin'])
export class CreateCategoryController {
  constructor(private registerCategory: RegisterCategoryUseCase) {}

  @Post()
  @UseInterceptors(AnyFilesInterceptor())
  async handle(
    @Body(bodyValidationPipe) body: BodySchema,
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

    const result = await this.registerCategory.execute({
      name,
      description,
      imageId: image_id,
      parentId: parent_id,
      selectedImageId: selected_image_id,
      sequence,
      image,
      selectedImage: selected_image,
    });

    if (result.isLeft()) {
      throw result.value;
    }

    return result.value.category;
  }
}
