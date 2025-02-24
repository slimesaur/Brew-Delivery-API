import { ToggleProductTemplateUseCase } from '@/domain/application/use-cases';
import { Roles } from '@/infra/auth/roles';
import { Controller, HttpCode, Post, Param } from '@nestjs/common';

@Controller('/product-templates/:id/toggle')
@Roles(['admin'])
export class ToggleProductTemplateController {
  constructor(private useCase: ToggleProductTemplateUseCase) {}

  @Post()
  @HttpCode(200)
  async handle(@Param('id') id: string) {
    const result = await this.useCase.execute({
      productTemplateId: id,
    });

    if (result.isLeft()) {
      throw result.value;
    }

    return result.value.productTemplate;
  }
}
