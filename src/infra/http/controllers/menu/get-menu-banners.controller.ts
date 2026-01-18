import { GetStorefrontBannersUseCase } from '@/domain/application/use-cases';
import { Public } from '@/infra/auth/public';
import { Controller, Get } from '@nestjs/common';

@Controller('/menu/banners')
@Public()
export class GetStorefrontBannersController {
  constructor(private getStorefrontBanners: GetStorefrontBannersUseCase) {}

  @Get()
  async handle() {
    const result = await this.getStorefrontBanners.execute();

    if (result.isLeft()) {
      throw result.value;
    }

    return result.value.banners.map((banner) => ({
      id: banner.id.toString(),
      name: banner.get('name'),
      sequence: banner.get('sequence'),
      category_id: banner.get('categoryId')?.toString() ?? null,
      sub_category_id: banner.get('subCategoryId')?.toString() ?? null,
      attachment_url: banner.get('attachmentUrl') ?? null,
    }));
  }
}
