import {
  createParamDecorator,
  ExecutionContext,
  ParseFilePipe,
  FileTypeValidator,
  MaxFileSizeValidator,
} from '@nestjs/common';

interface FileMapped {
  fileName: string;
  fileType: string;
  file: Buffer;
}

export type FileDecorated<T extends string> = Record<T, FileMapped | undefined>;

interface FileDecoratorOptions {
  maxSize?: number;
  fileType?: string;
}
export const FileDecorator = <T extends string>(
  fields: Record<T, FileDecoratorOptions>,
) =>
  createParamDecorator(
    (_data: unknown, ctx: ExecutionContext): FileDecorated<T> => {
      const request = ctx.switchToHttp().getRequest();
      const files: Express.Multer.File[] = request.files || [];

      const mappedFiles = Object.entries<FileDecoratorOptions>(fields).reduce<
        FileDecorated<T>
      >((acc, [field, options]) => {
        const file = files.find((f) => f.fieldname === field);
        if (file) {
          const pipe = new ParseFilePipe({
            validators: [
              ...(options.maxSize
                ? [new MaxFileSizeValidator({ maxSize: options.maxSize })]
                : []),
              ...(options.fileType
                ? [new FileTypeValidator({ fileType: options.fileType })]
                : []),
            ],
          });

          try {
            pipe.transform(file);
            acc[field as T] = {
              fileName: file.originalname,
              fileType: file.mimetype,
              file: file.buffer,
            };
          } catch (error) {
            throw error;
          }
        } else {
          acc[field as T] = undefined;
        }
        return acc;
      }, {} as FileDecorated<T>);

      return mappedFiles;
    },
  )();
