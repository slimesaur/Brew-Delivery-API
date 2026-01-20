import { GetStorefrontCategoriesUseCase } from '@/domain/application/use-cases';
import { Public } from '@/infra/auth/public';
import { Controller, Get } from '@nestjs/common';

@Controller('/menu/categories')
@Public()
export class GetStorefrontCategoriesController {
  constructor(
    private getStorefrontCategories: GetStorefrontCategoriesUseCase,
  ) {}

  @Get()
  async handle() {
    const result = await this.getStorefrontCategories.execute();

    if (result.isLeft()) {
      throw result.value;
    }

    return result.value.categories.map((category) => ({
      id: category.props.categoryId.toString(),
      name: category.props.name,
      description: category.props.description,
      sequence: category.props.sequence,
      parent_id: category.props.parentId?.toString() ?? null,
      image_url: category.props.imageUrl ?? null,
      selected_image_url: category.props.selectedImageUrl ?? null,
    }));
  }
}
