import { RegisterCategoryUseCase } from '@/domain/application/use-cases';
import { Roles } from '@/infra/auth/roles';
import { ZodValidationPipe } from '@/infra/http/pipes';
import { Body, Controller, Post } from '@nestjs/common';
import { z } from 'zod';

const bodySchema = z.object({
  name: z.string(),
  description: z.string().optional(),
  sequence: z.number().optional(),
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
  async handle(@Body(bodyValidationPipe) body: BodySchema) {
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
    });

    if (result.isLeft()) {
      throw result.value;
    }

    return result.value.category;
  }
}
