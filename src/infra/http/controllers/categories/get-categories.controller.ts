import {
  CategoryFilters,
  CategorySort,
} from '@/domain/application/repositories';
import { GetCategoriesUseCase } from '@/domain/application/use-cases';
import { Roles } from '@/infra/auth/roles';
import { CurrentUser, UserPayload } from '@/infra/http/decorators';
import { SearchParams, SearchParamsType } from '@/infra/http/decorators';
import { Controller, Get } from '@nestjs/common';

@Controller('/categories')
@Roles(['admin'])
export class GetCategoriesController {
  constructor(private getCategories: GetCategoriesUseCase) {}

  @Get()
  async handle(
    @CurrentUser() user: UserPayload,
    @SearchParams({
      filterKeys: CategoryFilters,
      sortKeys: CategorySort,
    })
    {
      limit,
      page,
      search,
      filter,
      sort,
    }: SearchParamsType<CategoryFilters, CategorySort>,
  ) {
    const categories = await this.getCategories.execute({
      limit,
      page,
      company: user.company_id,
      filter,
      search,
      sort,
    });

    if (categories.isLeft()) {
      throw categories.value;
    }

    return categories.value;
  }
}
