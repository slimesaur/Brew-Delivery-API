import { ToggleUserUseCase } from '@/domain/application/use-cases';
import { Roles } from '@/infra/auth/roles';
import { Controller, HttpCode, Post, Param } from '@nestjs/common';

@Controller('/accounts/:id/toggle')
@Roles(['admin'])
export class DeleteUserController {
  constructor(private useCase: ToggleUserUseCase) {}

  @Post()
  @HttpCode(200)
  async handle(@Param('id') id: string) {
    const result = await this.useCase.execute({
      userId: id,
    });

    if (result.isLeft()) {
      throw result.value;
    }

    return result.value.user;
  }
}
