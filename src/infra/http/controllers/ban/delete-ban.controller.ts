import { Controller, HttpCode, Delete, Param, Query } from '@nestjs/common';

import { DeleteBanUseCase } from '@/domain/application/use-cases';

import { Roles } from '@/infra/auth/roles';

@Controller('/bans/:id')
@Roles(['admin'])
export class DeleteBanController {
  constructor(private useCase: DeleteBanUseCase) {}

  @Delete()
  @HttpCode(204)
  async handle(@Param('id') id: string, @Query('value') value: string) {
    await this.useCase.execute({
      banId: id,
      banValue: value,
    });
  }
}
