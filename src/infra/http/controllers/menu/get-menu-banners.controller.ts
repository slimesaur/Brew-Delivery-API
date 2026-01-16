import { GetMenuBannersUseCase } from '@/domain/application/use-cases';
import { Public } from '@/infra/auth/public';
import { Controller, Get } from '@nestjs/common';

@Controller('/menu/banners')
@Public()
export class GetMenuBannersController {
  constructor(private getMenuBanners: GetMenuBannersUseCase) {}

  @Get()
  async handle() {
    const result = await this.getMenuBanners.execute();

    if (result.isLeft()) {
      throw result.value;
    }

    return result.value.banners.map((banner) => ({
      id: banner.id.toString(),
      name: banner.get('name'),
      sequence: banner.get('sequence'),
      categoryId: banner.get('categoryId')?.toString() ?? null,
      subCategoryId: banner.get('subCategoryId')?.toString() ?? null,
      attachmentId: banner.get('attachmentId')?.toString() ?? null,
    }));
  }
}
