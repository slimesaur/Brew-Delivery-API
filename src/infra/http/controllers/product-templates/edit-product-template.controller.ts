import { EditProductTemplateUseCase } from '@/domain/application/use-cases';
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
  name: z.string().optional(),
  sku: z.string().optional(),
  ean: z.string().optional(),
  sequence: z.coerce.number().optional(),
  attachment_id: z.string().nullable().optional(),
  category_id: z.string().nullable().optional(),
  category_name: z.string().optional(),
  sub_category_id: z.string().nullable().optional(),
  sub_category_name: z.string().optional(),
  description: z.string().optional().nullable(),
  standardPrice: z.coerce.number().optional(),
  metadata: z.record(z.any()).optional(),
});

const bodyValidationPipe = new ZodValidationPipe(bodySchema);

type BodySchema = z.infer<typeof bodySchema>;

@Controller('/product-templates/:id')
@Roles(['admin'])
export class EditProductTemplateController {
  constructor(private useCase: EditProductTemplateUseCase) {}

  @Patch()
  @HttpCode(200)
  @UseInterceptors(AnyFilesInterceptor())
  async handle(
    @Body(bodyValidationPipe) body: BodySchema,
    @Param('id') id: string,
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
      standardPrice,
      description,
      metadata,
      sku,
      ean,
    } = body;

    const response = await this.useCase.execute({
      productTemplateId: id,
      name,
      sku,
      ean,
      sequence,
      subCategoryId: sub_category_id,
      subCategoryName: sub_category_name,
      attachment: image,
      attachmentId: attachment_id,
      categoryId: category_id,
      categoryName: category_name,
      standardPrice,
      description,
      metadata,
    });

    if (response.isLeft()) {
      throw response.value;
    }

    return response.value.productTemplate;
  }
}
