import {
  AddressPresenter,
  UserPresenter,
} from '@/domain/application/presenters';
import { GetCurrentUserUseCase } from '@/domain/application/use-cases';
import { CurrentUser, UserPayload } from '@/infra/http/decorators';
import { Controller, Get } from '@nestjs/common';

@Controller('/sessions/me')
export class GetCurrentUserController {
  constructor(private useCase: GetCurrentUserUseCase) {}

  @Get()
  async handle(@CurrentUser() user: UserPayload) {
    const result = await this.useCase.execute({
      userId: user.sub,
    });

    if (result.isLeft()) {
      throw result.value;
    }

    return {
      ...UserPresenter.Presenter.serialize(result.value.user),
      default_address: result.value.defaultAddress
        ? AddressPresenter.Presenter.serialize(result.value.defaultAddress)
        : null,
    };
  }
}
