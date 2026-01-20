import { AddressPresenter } from '@/domain/application/presenters';
import { DeleteAddressUseCase } from '@/domain/application/use-cases';
import { CurrentUser, UserPayload } from '@/infra/http/decorators';
import { Controller, Delete, HttpCode, Param } from '@nestjs/common';

@Controller('/addresses/:id')
export class DeleteAddressController {
  constructor(private useCase: DeleteAddressUseCase) {}

  @Delete()
  @HttpCode(200)
  async handle(@CurrentUser() user: UserPayload, @Param('id') id: string) {
    const result = await this.useCase.execute({
      addressId: id,
      userId: user.sub,
    });

    if (result.isLeft()) {
      throw result.value;
    }

    return AddressPresenter.Presenter.serialize(result.value.address);
  }
}
