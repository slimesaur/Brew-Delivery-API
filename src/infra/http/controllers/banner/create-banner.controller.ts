import { Body, Controller, HttpCode, Post } from '@nestjs/common';
import { z } from 'zod';

import { ZodValidationPipe } from '@/infra/http/pipes/zod-validation-pipe';
import { RegisterBannerUseCase } from '@/domain/application/use-cases';

import { CurrentUser } from '@/infra/auth/current-user-decorator';
import { UserPayload } from '@/infra/auth/jwt.strategy';
import { Roles } from '@/infra/auth/roles';

const bodySchema = z.object({
  name: z.string(),
  sequence: z.number(),
  attachment_id: z.string().optional(),
  category_id: z.string().optional(),
  sub_category_id: z.string().optional(),
});

const bodyValidationPipe = new ZodValidationPipe(bodySchema);

type BodySchema = z.infer<typeof bodySchema>;

@Controller('/banners')
@Roles(['admin'])
export class CreateBannerController {
  constructor(private registerBanner: RegisterBannerUseCase) {}

  @Post()
  async handle(
    @Body(bodyValidationPipe) body: BodySchema,
    @CurrentUser() user: UserPayload,
  ) {
    const { name, sequence, sub_category_id, attachment_id, category_id } =
      body;

    await this.registerBanner.execute({
      name,
      sequence,
      subCategoryId: sub_category_id,
      attachmentId: attachment_id,
      categoryId: category_id,
    });
  }
}
