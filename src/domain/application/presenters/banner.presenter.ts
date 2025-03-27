import { Banner } from '@/domain/enterprise/entities';

class Presenter {
  static serialize(banner: Banner) {
    return {
      id: banner.id.toString(),
      name: banner.get('name'),
      created_at: banner.get('createdAt'),
      sequence: banner.get('sequence'),
      attachment_id: banner.get('attachmentId')?.toString(),
      category_id: banner.get('categoryId')?.toString(),
      subcategory_id: banner.get('subCategoryId')?.toString(),
    };
  }
}

export const BannerPresenter = { Presenter, Model: Banner };
