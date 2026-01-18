import { GetDefaultStorefrontUseCase } from '@/domain/application/use-cases';
import { Roles } from '@/infra/auth/roles';
import { Controller, Get } from '@nestjs/common';

@Controller('/storefronts/default')
@Roles(['admin'])
export class GetDefaultStorefrontController {
  constructor(private useCase: GetDefaultStorefrontUseCase) {}

  @Get()
  async handle() {
    const response = await this.useCase.execute();

    if (response.isLeft()) {
      throw response.value;
    }

    return response.value.storefront.toResponse();
  }
}
