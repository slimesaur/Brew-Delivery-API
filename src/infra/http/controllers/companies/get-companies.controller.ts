import { CompanyFilters, CompanySort } from '@/domain/application/repositories';
import { GetCompaniesUseCase } from '@/domain/application/use-cases';
import { Roles } from '@/infra/auth/roles';
import { CurrentUser, UserPayload } from '@/infra/http/decorators';
import { SearchParams, SearchParamsType } from '@/infra/http/decorators';
import { Controller, Get } from '@nestjs/common';

@Controller('/companies')
@Roles(['admin'])
export class GetCompaniesController {
  constructor(private getCompanies: GetCompaniesUseCase) {}

  @Get()
  async handle(
    @CurrentUser() user: UserPayload,
    @SearchParams({
      filterKeys: Object.values(CompanyFilters),
      sortKeys: Object.values(CompanySort),
    })
    {
      limit,
      page,
      search,
      filter,
      sort,
    }: SearchParamsType<CompanyFilters, CompanySort>,
  ) {
    const companies = await this.getCompanies.execute({
      limit,
      page,
      company: user.company_id,
      filter,
      search,
      sort,
    });

    if (companies.isLeft()) {
      throw companies.value;
    }

    return companies.value;
  }
}
