import {
  ProductProductFilters,
  ProductProductSort,
} from '@/domain/application/repositories';
import { GetProductProductsUseCase } from '@/domain/application/use-cases';
import { Roles } from '@/infra/auth/roles';
import { CurrentUser, UserPayload } from '@/infra/http/decorators';
import { SearchParams, SearchParamsType } from '@/infra/http/decorators';
import { Controller, Get } from '@nestjs/common';

@Controller('/product-products')
@Roles(['admin'])
export class GetProductProductsController {
  constructor(private getProductProducts: GetProductProductsUseCase) {}

  @Get()
  async handle(
    @CurrentUser() user: UserPayload,
    @SearchParams({
      filterKeys: ProductProductFilters,
      sortKeys: ProductProductSort,
    })
    {
      limit,
      page,
      search,
      filter,
      sort,
    }: SearchParamsType<ProductProductFilters, ProductProductSort>,
  ) {
    const productproducts = await this.getProductProducts.execute({
      limit,
      page,
      company: user.company_id,
      filter,
      search,
      sort,
    });

    if (productproducts.isLeft()) {
      throw productproducts.value;
    }

    return productproducts.value;
  }
}
