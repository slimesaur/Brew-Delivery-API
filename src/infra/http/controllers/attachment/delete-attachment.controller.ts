import { DeleteAttachmentUseCase } from '@/domain/application/use-cases';
import { Roles } from '@/infra/auth/roles';
import { Controller, Param, Delete, UseInterceptors } from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';

@Controller('/attachments/:attachmentId')
@Roles(['admin'])
export class DeleteAttachmentController {
  constructor(private deleteAttachmentUseCase: DeleteAttachmentUseCase) {}

  @Delete()
  @UseInterceptors(FileInterceptor('file'))
  async handle(@Param('attachmentId') attachmentId: string) {
    const result = await this.deleteAttachmentUseCase.execute({
      attachmentId,
    });

    if (result.isLeft()) {
      const error = result.value;

      throw error;
    }

    const { attachment } = result.value;

    return {
      attachmentId: attachment.id.toString(),
    };
  }
}
