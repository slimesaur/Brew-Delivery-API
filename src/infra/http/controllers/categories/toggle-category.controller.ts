import { ToggleCategoryUseCase } from '@/domain/application/use-cases';
import { Roles } from '@/infra/auth/roles';
import { Controller, HttpCode, Post, Param } from '@nestjs/common';

@Controller('/categories/:id/toggle')
@Roles(['admin'])
export class ToggleCategoryController {
  constructor(private useCase: ToggleCategoryUseCase) {}

  @Post()
  @HttpCode(200)
  async handle(@Param('id') id: string) {
    const result = await this.useCase.execute({
      categoryId: id,
    });

    if (result.isLeft()) {
      throw result.value;
    }

    return result.value.category;
  }
}
