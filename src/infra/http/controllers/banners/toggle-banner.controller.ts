import { ToggleBannerUseCase } from '@/domain/application/use-cases';
import { Roles } from '@/infra/auth/roles';
import { Controller, HttpCode, Post, Param } from '@nestjs/common';

@Controller('/banners/:id/toggle')
@Roles(['admin'])
export class ToggleBannerController {
  constructor(private useCase: ToggleBannerUseCase) {}

  @Post()
  @HttpCode(200)
  async handle(@Param('id') id: string) {
    const result = await this.useCase.execute({
      bannerId: id,
    });

    if (result.isLeft()) {
      throw result.value;
    }

    return result.value.banner;
  }
}
