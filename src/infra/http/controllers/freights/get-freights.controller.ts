import { GetFreightsUseCase } from '@/domain/application/use-cases';
import { Roles } from '@/infra/auth/roles';
import { CurrentUser, UserPayload } from '@/infra/http/decorators';
import { SearchParams, SearchParamsType } from '@/infra/http/decorators';
import { Controller, Get } from '@nestjs/common';

@Controller('/freights')
@Roles(['admin'])
export class GetFreightsController {
  constructor(private getFreights: GetFreightsUseCase) {}

  @Get()
  async handle(
    @CurrentUser() user: UserPayload,
    @SearchParams({
      filterKeys: ['name', 'cnpj', 'id'],
    })
    {
      limit,
      page,
      search,
      filter,
    }: SearchParamsType<{ name?: string; cnpj?: string; id?: string }>,
  ) {
    const freights = await this.getFreights.execute({
      limit,
      page,
      company: user.company_id,
      filter,
      search,
    });

    if (freights.isLeft()) {
      throw freights.value;
    }

    return freights.value;
  }
}
