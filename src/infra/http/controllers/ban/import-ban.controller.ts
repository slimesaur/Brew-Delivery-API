import { InvalidLineError } from '@/core/errors';
import { RegisterBanUseCase } from '@/domain/application/use-cases';
import { CurrentUser, UserPayload } from '@/infra/auth/current-user-decorator';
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
  tipo: z.enum(['email', 'telefone', 'documento']).transform((value) => {
    switch (value) {
      case 'email':
        return 'EMAIL';
      case 'telefone':
        return 'PHONE';
      default:
        return 'DOCUMENT';
    }
  }),
  valor: z.string(),
});

type BodySchema = z.infer<typeof bodySchema>;

@Controller('/bans/import')
@Roles(['admin'])
export class ImportBanController {
  constructor(private registerBan: RegisterBanUseCase) {}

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
    @CurrentUser() user: UserPayload,
  ) {
    const csvTransform = new CsvTransform(bodySchema);
    const csvWritable = new CsvWritable((data: BodySchema) => {
      return this.registerBan.execute({
        createdBy: user.sub,
        type: data.tipo,
        value: data.valor,
      });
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
      return {
        errors,
      };
    }
  }
}
