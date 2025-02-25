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
      filterKeys: ['name', 'cnpj', 'active', 'id'],
    })
    {
      limit,
      page,
      search,
      filter,
    }: SearchParamsType<{
      name?: string;
      cnpj?: string;
      id?: string;
      active?: string;
    }>,
  ) {
    const companies = await this.getCompanies.execute({
      limit,
      page,
      company: user.company_id,
      filter,
      search,
    });

    if (companies.isLeft()) {
      throw companies.value;
    }

    return companies.value;
  }
}
