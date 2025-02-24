import { EditBannerUseCase } from '@/domain/application/use-cases';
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

@Controller('/banners/:id/attachment')
@Roles(['admin'])
export class UploadBannerAttachmentController {
  constructor(private useCase: EditBannerUseCase) {}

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
  ) {
    const result = await this.useCase.execute({
      bannerId: id,
      fileName: file.originalname,
      fileType: file.mimetype,
      file: file.buffer,
    });

    if (result.isLeft()) {
      const error = result.value;

      throw error;
    }

    return result.value.banner;
  }
}
