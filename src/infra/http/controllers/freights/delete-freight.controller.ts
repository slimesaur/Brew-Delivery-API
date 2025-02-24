import { DeleteFreightUseCase } from '@/domain/application/use-cases';
import { Roles } from '@/infra/auth/roles';
import { CurrentUser, UserPayload } from '@/infra/http/decorators';
import { Controller, HttpCode, Delete, Param } from '@nestjs/common';

@Controller('/freights/:id')
@Roles(['admin', 'employee'])
export class ToggleStatusFreightController {
  constructor(private useCase: DeleteFreightUseCase) {}

  @Delete()
  @HttpCode(200)
  async handle(@CurrentUser() user: UserPayload, @Param('id') id: string) {
    const result = await this.useCase.execute({
      freightId: id,
      userId: user.sub,
    });

    if (result.isLeft()) {
      throw result.value;
    }

    return result.value.freight;
  }
}
