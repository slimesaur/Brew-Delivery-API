import { Controller, HttpCode, Post, Param } from '@nestjs/common';

import { ToggleBannerUseCase } from '@/domain/application/use-cases';

import { Roles } from '@/infra/auth/roles';

@Controller('/banners/:id/toggle')
@Roles(['admin'])
export class ToggleBannerController {
  constructor(private useCase: ToggleBannerUseCase) {}

  @Post()
  @HttpCode(204)
  async handle(@Param('id') id: string) {
    await this.useCase.execute({
      bannerId: id,
    });
  }
}
