import { InvalidLineError, CsvImportError } from '@/core/errors';
import {
  RegisterProductTemplateUseCase,
  EditProductTemplateUseCase,
} from '@/domain/application/use-cases';
import { Roles } from '@/infra/auth/roles';
import { generateCsvTemplateBuffer } from '@/utils/generate-csv-template';
import {
  Controller,
  FileTypeValidator,
  Get,
  HttpCode,
  MaxFileSizeValidator,
  ParseFilePipe,
  Post,
  Res,
  UploadedFile,
  UseInterceptors,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { Response } from 'express';
import { Readable } from 'stream';
import { pipeline } from 'stream/promises';
import { z } from 'zod';

import { CsvTransform, CsvWritable } from '../../transformers';

const bodySchema = z.object({
  id: z.string().optional(),
  name: z.string(),
  sku: z
    .string()
    .optional()
    .nullable()
    .transform((value) => value || undefined),
  ean: z
    .string()
    .optional()
    .nullable()
    .transform((value) => value || undefined),
  description: z
    .string()
    .optional()
    .nullable()
    .transform((value) => value || undefined),
  sequence: z.coerce
    .number()
    .optional()
    .nullable()
    .transform((value) => value || undefined),
  standard_price: z.coerce
    .number()
    .transform((value) =>
      value ? Number(String(value).replace(',', '.')) : 0,
    ),
  attachment_id: z
    .string()
    .optional()
    .nullable()
    .transform((value) => value || undefined),
  category_id: z
    .string()
    .optional()
    .nullable()
    .transform((value) => value || undefined),
  category_name: z
    .string()
    .optional()
    .nullable()
    .transform((value) => value || undefined),
  sub_category_id: z
    .string()
    .optional()
    .nullable()
    .transform((value) => value || undefined),
  sub_category_name: z
    .string()
    .optional()
    .nullable()
    .transform((value) => value || undefined),
});

type BodySchema = z.infer<typeof bodySchema>;

@Controller('/product-templates/import')
@Roles(['admin'])
export class ImportProductTemplateController {
  constructor(
    private registerProductTemplate: RegisterProductTemplateUseCase,
    private editProductTemplate: EditProductTemplateUseCase,
  ) {}

  @Get()
  async downloadTemplate(@Res() res: Response) {
    const csvBuffer = generateCsvTemplateBuffer(bodySchema);

    res.set({
      'Content-Type': 'text/csv',
      'Content-Disposition':
        'attachment; filename="product-template-import.csv"',
      'Content-Length': csvBuffer.length.toString(),
    });

    res.send(csvBuffer);
  }

  @Post()
  @UseInterceptors(FileInterceptor('file'))
  @HttpCode(201)
  async handle(
    @UploadedFile(
      new ParseFilePipe({
        validators: [
          new MaxFileSizeValidator({
            maxSize: 1024 * 1024 * 10, // 10mb
          }),
          new FileTypeValidator({
            fileType: 'text/csv',
          }),
        ],
      }),
    )
    file: Express.Multer.File,
  ) {
    const csvTransform = new CsvTransform(bodySchema);
    const csvWritable = new CsvWritable((data: BodySchema) => {
      if (data.id) {
        return this.editProductTemplate.execute({
          productTemplateId: data.id,
          name: data.name,
          sku: data.sku,
          description: data.description,
          sequence: data.sequence,
          standardPrice: data.standard_price,
          attachmentId: data.attachment_id,
          categoryId: data.category_id,
          categoryName: data.category_name,
          subCategoryId: data.sub_category_id,
          subCategoryName: data.sub_category_name,
        });
      } else {
        return this.registerProductTemplate.execute({
          name: data.name,
          sku: data.sku,
          description: data.description,
          sequence: data.sequence,
          standardPrice: data.standard_price,
          attachmentId: data.attachment_id,
          categoryId: data.category_id,
          categoryName: data.category_name,
          subCategoryId: data.sub_category_id,
          subCategoryName: data.sub_category_name,
        });
      }
    });

    try {
      await pipeline(
        Readable.from(file.buffer.toString()),
        csvTransform,
        csvWritable,
      );
    } catch (error) {
      throw new CsvImportError([error as InvalidLineError]);
    }
  }
}
