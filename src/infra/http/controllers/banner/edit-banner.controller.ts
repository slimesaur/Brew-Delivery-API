import { Controller, HttpCode, Param, Body, Patch } from '@nestjs/common';
import { z } from 'zod';

import { ZodValidationPipe } from '@/infra/http/pipes/zod-validation-pipe';
import { EditBannerUseCase } from '@/domain/application/use-cases';

import { Roles } from '@/infra/auth/roles';

const bodySchema = z.object({
  name: z.string().optional(),
  sequence: z.number().optional(),
  attachment_id: z.string().nullable().optional(),
  category_id: z.string().optional(),
  sub_category_id: z.string().optional(),
});

const bodyValidationPipe = new ZodValidationPipe(bodySchema);

type BodySchema = z.infer<typeof bodySchema>;

@Controller('/banners/:id')
@Roles(['admin'])
export class EditBannerController {
  constructor(private useCase: EditBannerUseCase) {}

  @Patch()
  @HttpCode(204)
  async handle(
    @Body(bodyValidationPipe) body: BodySchema,
    @Param('id') id: string,
  ) {
    const { name, sequence, attachment_id, category_id, sub_category_id } =
      body;

    const response = await this.useCase.execute({
      bannerId: id,
      name,
      sequence,
      attachmentId: attachment_id,
      categoryId: category_id,
      subCategoryId: sub_category_id,
    });

    if (response.isLeft()) {
      throw response.value;
    }

    return response.value;
  }
}
