import { UserFilters, UserSort } from '@/domain/application/repositories';
import { GetUsersUseCase } from '@/domain/application/use-cases';
import { Roles } from '@/infra/auth/roles';
import { CurrentUser, UserPayload } from '@/infra/http/decorators';
import { SearchParams, SearchParamsType } from '@/infra/http/decorators';
import { Controller, Get } from '@nestjs/common';

@Controller('/accounts')
@Roles(['admin'])
export class GetUsersController {
  constructor(private getUsers: GetUsersUseCase) {}

  @Get()
  async handle(
    @CurrentUser() user: UserPayload,
    @SearchParams({
      filterKeys: Object.values(UserFilters),
      sortKeys: Object.values(UserSort),
    })
    {
      limit,
      page,
      search,
      filter,
      sort,
    }: SearchParamsType<UserFilters, UserSort>,
  ) {
    const users = await this.getUsers.execute({
      limit,
      page,
      company: user.company_id,
      filter,
      search,
      sort,
    });

    if (users.isLeft()) {
      throw users.value;
    }

    return users.value;
  }
}
