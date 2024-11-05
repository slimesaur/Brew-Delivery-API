import { GetCompaniesUseCase } from '@/domain/application/use-cases';
import { CurrentUser, UserPayload } from '@/infra/auth/current-user-decorator';
import { Roles } from '@/infra/auth/roles';
import { Controller, Get, Query } from '@nestjs/common';

@Controller('/companies')
@Roles(['admin'])
export class GetCompaniesController {
  constructor(private getCompanies: GetCompaniesUseCase) {}

  @Get()
  async handle(
    @CurrentUser() user: UserPayload,
    @Query('limit') limit: number,
    @Query('page') page: number,
    @Query('search') search: string,
    @Query('name') name: string,
    @Query('cnpj') cnpj: string,
  ) {
    const companies = await this.getCompanies.execute({
      limit,
      page,
      company: user.company_id,
      filter: {
        name,
        cnpj,
      },
      search,
    });

    return companies;
  }
}
