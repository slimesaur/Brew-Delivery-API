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
import { z } from 'zod';

import { CsvTransform, CsvWritable } from '../../transformers';

const bodySchema = z.object({
  id: z
    .string()
    .transform((val) => val || undefined)
    .optional(),
  name: z.string(),
  description: z
    .string()
    .transform((val) => val || undefined)
    .optional(),
  sequence: z
    .string()
    .transform((val) => (val ? Number(val) : undefined))
    .optional(),
  parent_id: z
    .string()
    .transform((val) => val || undefined)
    .optional(),
  parent_name: z
    .string()
    .transform((val) => val || undefined)
    .optional(),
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
          description: data.description,
          sequence: data.sequence,
          parentId: data.parent_id,
          parentName: data.parent_name,
        });
      } else {
        return this.registerCategory.execute({
          name: data.name,
          description: data.description,
          sequence: data.sequence,
          parentId: data.parent_id,
          parentName: data.parent_name,
        });
      }
    });

    const errors: InvalidLineError[] = [];

    csvWritable.on('error', (error: InvalidLineError) => {
      errors.push(error);
    });

    const result = new Promise((resolve) => csvWritable.on('finish', resolve));

    const stream = Readable.from(file.buffer.toString());

    stream.pipe(csvTransform).pipe(csvWritable);

    await result;

    if (errors.length) {
      throw new CsvImportError(errors);
    }
  }
}
