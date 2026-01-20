import { UserPresenter } from '@/domain/application/presenters';
import { SetDefaultAddressUseCase } from '@/domain/application/use-cases';
import { CurrentUser, UserPayload } from '@/infra/http/decorators';
import { Controller, HttpCode, Param, Post } from '@nestjs/common';

@Controller('/addresses/:id/default')
export class SetDefaultAddressController {
  constructor(private useCase: SetDefaultAddressUseCase) {}

  @Post()
  @HttpCode(200)
  async handle(@CurrentUser() user: UserPayload, @Param('id') id: string) {
    const result = await this.useCase.execute({
      addressId: id,
      userId: user.sub,
    });

    if (result.isLeft()) {
      throw result.value;
    }

    return UserPresenter.Presenter.serialize(result.value.user);
  }
}
