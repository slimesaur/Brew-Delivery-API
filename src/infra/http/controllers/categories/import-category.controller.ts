import { InvalidLineError, CsvImportError } from '@/core/errors';
import {
  RegisterCategoryUseCase,
  EditCategoryUseCase,
} from '@/domain/application/use-cases';
import { Roles } from '@/infra/auth/roles';
import {
  Controller,
  FileTypeValidator,
  HttpCode,
  MaxFileSizeValidator,
  ParseFilePipe,
  Post,
  UploadedFile,
  UseInterceptors,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { Readable } from 'stream';
import { pipeline } from 'stream/promises';
import { z } from 'zod';

import { CsvTransform, CsvWritable } from '../../transformers';

const bodySchema = z.object({
  id: z.string().optional(),
  name: z.string(),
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
  parent_id: z
    .string()
    .optional()
    .nullable()
    .transform((value) => value || undefined),
  parent_name: z
    .string()
    .optional()
    .nullable()
    .transform((value) => value || undefined),
});

type BodySchema = z.infer<typeof bodySchema>;

@Controller('/categories/import')
@Roles(['admin'])
export class ImportCategoryController {
  constructor(
    private registerCategory: RegisterCategoryUseCase,
    private editCategory: EditCategoryUseCase,
  ) {}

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
        return this.editCategory.execute({
          categoryId: data.id,
          name: data.name,
          description: data.description ?? undefined,
          sequence: data.sequence ?? undefined,
          parentId: data.parent_id ?? undefined,
          parentName: data.parent_name ?? undefined,
        });
      } else {
        return this.registerCategory.execute({
          name: data.name,
          description: data.description ?? undefined,
          sequence: data.sequence ?? undefined,
          parentId: data.parent_id ?? undefined,
          parentName: data.parent_name ?? undefined,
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
