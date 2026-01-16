import { GetMenuCategoriesUseCase } from '@/domain/application/use-cases';
import { Public } from '@/infra/auth/public';
import { Controller, Get } from '@nestjs/common';

@Controller('/menu/categories')
@Public()
export class GetMenuCategoriesController {
  constructor(private getMenuCategories: GetMenuCategoriesUseCase) {}

  @Get()
  async handle() {
    const result = await this.getMenuCategories.execute();

    if (result.isLeft()) {
      throw result.value;
    }

    return result.value.categories.map((category) => ({
      id: category.props.categoryId.toString(),
      name: category.props.name,
      description: category.props.description,
      sequence: category.props.sequence,
      parentId: category.props.parentId?.toString() ?? null,
      imageUrl: category.props.imageUrl ?? null,
      selectedImageUrl: category.props.selectedImageUrl ?? null,
    }));
  }
}
