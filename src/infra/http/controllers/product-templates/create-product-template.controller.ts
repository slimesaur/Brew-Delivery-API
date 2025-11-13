import { RegisterProductTemplateUseCase } from '@/domain/application/use-cases';
import { Roles } from '@/infra/auth/roles';
import { FileDecorator, FileDecorated } from '@/infra/http/decorators';
import { ZodValidationPipe } from '@/infra/http/pipes';
import { Body, Controller, Post, UseInterceptors } from '@nestjs/common';
import { AnyFilesInterceptor } from '@nestjs/platform-express';
import { z } from 'zod';

const bodySchema = z.object({
  name: z.string(),
  sequence: z.coerce.number(),
  standard_price: z.coerce.number(),
  sku: z.string().optional(),
  ean: z.string().optional(),
  attachment_id: z.string().optional(),
  category_id: z.string().optional(),
  category_name: z.string().optional(),
  sub_category_id: z.string().optional(),
  sub_category_name: z.string().optional(),
  description: z.string().optional().nullable(),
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
  @UseInterceptors(AnyFilesInterceptor())
  async handle(
    @Body(bodyValidationPipe) body: BodySchema,
    @FileDecorator({
      image: { maxSize: 1024 * 1024 * 2, fileType: '.(png|jpg|jpeg)' },
    })
    { image }: FileDecorated<'image'>,
  ) {
    const {
      name,
      sequence,
      sub_category_id,
      sub_category_name,
      attachment_id,
      category_id,
      category_name,
      standard_price,
      description,
      metadata,
      sku,
      ean,
    } = body;

    const result = await this.registerProductTemplate.execute({
      name,
      sku,
      ean,
      sequence,
      subCategoryId: sub_category_id,
      subCategoryName: sub_category_name,
      attachmentId: attachment_id,
      attachment: image,
      categoryId: category_id,
      categoryName: category_name,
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
