import { Controller, HttpCode, Delete, Query, Param } from '@nestjs/common';

import { DeleteBanUseCase } from '@/domain/application/use-cases';

import { Roles } from '@/infra/auth/roles';

@Controller(['/bans', '/bans/:id'])
@Roles(['admin'])
export class DeleteBanController {
  constructor(private useCase: DeleteBanUseCase) {}

  @Delete()
  @HttpCode(204)
  async handle(
    @Param('id') id: string,
    @Query('idQuery') idQuery: string,
    @Query('value') value: string,
  ) {
    await this.useCase.execute({
      banId: id || idQuery,
      banValue: value,
    });
  }
}
