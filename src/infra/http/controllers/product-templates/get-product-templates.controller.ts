import {
  ProductTemplateFilters,
  ProductTemplateSort,
} from '@/domain/application/repositories';
import { GetProductTemplatesUseCase } from '@/domain/application/use-cases';
import { Roles } from '@/infra/auth/roles';
import { CurrentUser, UserPayload } from '@/infra/http/decorators';
import { SearchParams, SearchParamsType } from '@/infra/http/decorators';
import { Controller, Get } from '@nestjs/common';

@Controller('/product-templates')
@Roles(['admin'])
export class GetProductTemplatesController {
  constructor(private getProductTemplates: GetProductTemplatesUseCase) {}

  @Get()
  async handle(
    @CurrentUser() user: UserPayload,
    @SearchParams({
      filterKeys: ProductTemplateFilters,
      sortKeys: ProductTemplateSort,
    })
    {
      limit,
      page,
      search,
      filter,
      sort,
    }: SearchParamsType<ProductTemplateFilters, ProductTemplateSort>,
  ) {
    const producttemplates = await this.getProductTemplates.execute({
      limit,
      page,
      company: user.company_id,
      filter,
      search,
      sort,
    });

    if (producttemplates.isLeft()) {
      throw producttemplates.value;
    }

    return producttemplates.value;
  }
}
