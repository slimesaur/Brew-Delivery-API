import { RegisterProductTemplateUseCase } from '@/domain/application/use-cases';
import { Roles } from '@/infra/auth/roles';
import { ZodValidationPipe } from '@/infra/http/pipes';
import { Body, Controller, Post } from '@nestjs/common';
import { z } from 'zod';

const bodySchema = z.object({
  name: z.string(),
  sequence: z.number(),
  standard_price: z.number(),
  sku: z.string().optional(),
  attachment_id: z.string().optional(),
  category_id: z.string().optional(),
  sub_category_id: z.string().optional(),
  description: z.string().optional(),
  metadata: z.record(z.any()).optional(),
});

const bodyValidationPipe = new ZodValidationPipe(bodySchema);

type BodySchema = z.infer<typeof bodySchema>;

@Controller('/product-templates')
@Roles(['admin'])
export class CreateProductTemplateController {
  constructor(
    private registerProductTemplate: RegisterProductTemplateUseCase,
  ) {}

  @Post()
  async handle(@Body(bodyValidationPipe) body: BodySchema) {
    const {
      name,
      sequence,
      sub_category_id,
      attachment_id,
      category_id,
      standard_price,
      description,
      metadata,
      sku,
    } = body;

    const result = await this.registerProductTemplate.execute({
      name,
      sku,
      sequence,
      subCategoryId: sub_category_id,
      attachmentId: attachment_id,
      categoryId: category_id,
      standardPrice: standard_price,
      description,
      metadata,
    });

    if (result.isLeft()) {
      throw result.value;
    }

    return result.value.productTemplate;
  }
}
