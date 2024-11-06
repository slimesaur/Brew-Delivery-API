import { DeleteBanUseCase } from '@/domain/application/use-cases';
import { Roles } from '@/infra/auth/roles';
import { Controller, HttpCode, Delete, Query, Param } from '@nestjs/common';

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
    const result = await this.useCase.execute({
      banId: id || idQuery,
      banValue: value,
    });

    if (result.isLeft()) {
      throw result.value;
    }
  }
}
