import { EditProductTemplateUseCase } from '@/domain/application/use-cases';
import { Roles } from '@/infra/auth/roles';
import { ZodValidationPipe } from '@/infra/http/pipes';
import { Controller, HttpCode, Param, Body, Patch } from '@nestjs/common';
import { z } from 'zod';

const bodySchema = z.object({
  name: z.string().optional(),
  sku: z.string().optional(),
  sequence: z.number().optional(),
  attachment_id: z.string().nullable().optional(),
  category_id: z.string().nullable().optional(),
  sub_category_id: z.string().nullable().optional(),
  description: z.string().optional(),
  standardPrice: z.number().optional(),
  metadata: z.record(z.any()).optional(),
});

const bodyValidationPipe = new ZodValidationPipe(bodySchema);

type BodySchema = z.infer<typeof bodySchema>;

@Controller('/product-templates/:id')
@Roles(['admin'])
export class EditProductTemplateController {
  constructor(private useCase: EditProductTemplateUseCase) {}

  @Patch()
  @HttpCode(204)
  async handle(
    @Body(bodyValidationPipe) body: BodySchema,
    @Param('id') id: string,
  ) {
    const {
      name,
      sequence,
      sub_category_id,
      attachment_id,
      category_id,
      standardPrice,
      description,
      metadata,
      sku,
    } = body;

    const response = await this.useCase.execute({
      productTemplateId: id,
      name,
      sku,
      sequence,
      subCategoryId: sub_category_id,
      attachmentId: attachment_id,
      categoryId: category_id,
      standardPrice,
      description,
      metadata,
    });

    if (response.isLeft()) {
      throw response.value;
    }

    return response.value;
  }
}
