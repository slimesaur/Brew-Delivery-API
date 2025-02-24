import { EditCategoryUseCase } from '@/domain/application/use-cases';
import { Roles } from '@/infra/auth/roles';
import {
  Controller,
  FileTypeValidator,
  MaxFileSizeValidator,
  Param,
  ParseFilePipe,
  Post,
  UploadedFile,
  UseInterceptors,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';

@Controller('/categories/:id/attachment/:type')
@Roles(['admin'])
export class UploadCategoryAttachmentController {
  constructor(private useCase: EditCategoryUseCase) {}

  @Post()
  @UseInterceptors(FileInterceptor('file'))
  async handle(
    @UploadedFile(
      new ParseFilePipe({
        validators: [
          new MaxFileSizeValidator({
            maxSize: 1024 * 1024 * 2, // 2mb
          }),
          new FileTypeValidator({
            fileType: '.(png|jpg|jpeg)',
          }),
        ],
      }),
    )
    file: Express.Multer.File,
    @Param('id') id: string,
    @Param('type') attachmentType: string,
  ) {
    const attach = {
      fileName: file.originalname,
      fileType: file.mimetype,
      file: file.buffer,
    };
    const result = await this.useCase.execute({
      categoryId: id,
      selectedImage: attachmentType === 'selected' ? attach : undefined,
      image: attachmentType !== 'selected' ? attach : undefined,
    });

    if (result.isLeft()) {
      const error = result.value;

      throw error;
    }

    return result.value.category;
  }
}
