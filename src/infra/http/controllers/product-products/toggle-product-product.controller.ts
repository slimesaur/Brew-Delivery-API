import { ToggleProductProductUseCase } from '@/domain/application/use-cases';
import { Roles } from '@/infra/auth/roles';
import { Controller, HttpCode, Post, Param } from '@nestjs/common';

@Controller('/product-products/:id/toggle')
@Roles(['employee'])
export class ToggleProductProductController {
  constructor(private useCase: ToggleProductProductUseCase) {}

  @Post()
  @HttpCode(200)
  async handle(@Param('id') id: string) {
    const result = await this.useCase.execute({
      productProductId: id,
    });

    if (result.isLeft()) {
      throw result.value;
    }

    return result.value.productProduct;
  }
}
