import { GetBansUseCase } from '@/domain/application/use-cases';
import { Roles } from '@/infra/auth/roles';
import { CurrentUser, UserPayload } from '@/infra/http/decorators';
import { Controller, Get, Query } from '@nestjs/common';

@Controller('/bans')
@Roles(['admin'])
export class GetBanController {
  constructor(private getBans: GetBansUseCase) {}

  @Get()
  async handle(
    @CurrentUser() user: UserPayload,
    @Query('limit') limit: number,
    @Query('page') page: number,
    @Query('filter') filter: string,
    @Query('search') search: string,
  ) {
    const bans = await this.getBans.execute({
      limit,
      page,
      company: user.company_id,
      filter,
      search,
    });

    if (bans.isLeft()) {
      throw bans.value;
    }

    return bans;
  }
}
