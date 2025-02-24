import { ToggleCompanyUseCase } from '@/domain/application/use-cases';
import { Roles } from '@/infra/auth/roles';
import { Controller, HttpCode, Post, Param } from '@nestjs/common';

@Controller('/companies/:id/toggle')
@Roles(['admin'])
export class DeleteCompanyController {
  constructor(private useCase: ToggleCompanyUseCase) {}

  @Post()
  @HttpCode(200)
  async handle(@Param('id') id: string) {
    const result = await this.useCase.execute({
      companyId: id,
    });

    if (result.isLeft()) {
      throw result.value;
    }

    return result.value.company;
  }
}
