import { EditCategoryUseCase } from '@/domain/application/use-cases';
import { Roles } from '@/infra/auth/roles';
import { ZodValidationPipe } from '@/infra/http/pipes';
import { Controller, HttpCode, Param, Body, Patch } from '@nestjs/common';
import { z } from 'zod';

const bodySchema = z.object({
  name: z.string().optional(),
  description: z.string().optional().nullable(),
  sequence: z.number().optional(),
  parent_id: z.string().optional(),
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
  async handle(
    @Body(bodyValidationPipe) body: BodySchema,
    @Param('id') id: string,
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
      imageId: image_id,
      parentId: parent_id,
      selectedImageId: selected_image_id,
      sequence,
    });

    if (response.isLeft()) {
      throw response.value;
    }

    return response.value.category;
  }
}
