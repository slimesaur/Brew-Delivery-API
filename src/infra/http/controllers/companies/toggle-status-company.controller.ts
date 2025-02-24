import { ToggleStatusCompanyUseCase } from '@/domain/application/use-cases';
import { Roles } from '@/infra/auth/roles';
import { CurrentUser, UserPayload } from '@/infra/http/decorators';
import { Controller, HttpCode, Post, Param } from '@nestjs/common';

@Controller('/companies/:id/status')
@Roles(['admin', 'employee'])
export class ToggleStatusCompanyController {
  constructor(private useCase: ToggleStatusCompanyUseCase) {}

  @Post()
  @HttpCode(200)
  async handle(@CurrentUser() user: UserPayload, @Param('id') id: string) {
    const result = await this.useCase.execute({
      companyId: id,
      userId: user.sub,
    });

    if (result.isLeft()) {
      throw result.value;
    }

    return result.value.company;
  }
}
