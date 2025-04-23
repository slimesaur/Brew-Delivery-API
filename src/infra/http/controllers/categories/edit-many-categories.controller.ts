import { EditManyCategoriesUseCase } from '@/domain/application/use-cases';
import { Roles } from '@/infra/auth/roles';
import { ZodValidationPipe } from '@/infra/http/pipes';
import { Controller, HttpCode, Body, Patch } from '@nestjs/common';
import { z } from 'zod';

const bodySchema = z.object({
  updates: z.array(
    z.object({
      categoryId: z.string(),
      sequence: z.coerce.number(),
      parentId: z.string().nullable().optional(),
    }),
  ),
});

const bodyValidationPipe = new ZodValidationPipe(bodySchema);

type BodySchema = z.infer<typeof bodySchema>;

@Controller('/categories-bulk')
@Roles(['admin'])
export class EditManyCategoriesController {
  constructor(private useCase: EditManyCategoriesUseCase) {}

  @Patch()
  @HttpCode(200)
  async handle(@Body(bodyValidationPipe) body: BodySchema) {
    const response = await this.useCase.execute({
      updates: body.updates,
    });

    if (response.isLeft()) {
      throw response.value;
    }

    return response.value.updatedCategories;
  }
}
