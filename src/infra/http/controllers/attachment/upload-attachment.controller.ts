import { UploadAttachmentUseCase } from '@/domain/application/use-cases';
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

@Controller('/attachments/:attachmentId')
@Roles(['admin'])
export class UploadAttachmentController {
  constructor(private uploadAttachmentUseCase: UploadAttachmentUseCase) {}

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
    @Param('attachmentId') attachmentId: string,
  ) {
    const result = await this.uploadAttachmentUseCase.execute({
      attachmentId,
      fileName: file.originalname,
      fileType: file.mimetype,
      body: file.buffer,
      createNotExists: false,
    });

    if (result.isLeft()) {
      const error = result.value;

      throw error;
    }

    const { attachment } = result.value;

    return {
      attachmentId: attachment.id.toString(),
      url: attachment.get('url'),
    };
  }
}
