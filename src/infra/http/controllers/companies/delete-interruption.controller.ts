import { DeleteInterruptionUseCase } from '@/domain/application/use-cases';
import { Roles } from '@/infra/auth/roles';
import { CurrentUser, UserPayload } from '@/infra/http/decorators';
import { Controller, Get, Param } from '@nestjs/common';

@Controller('/company/:id/status/:interruptionId')
@Roles(['admin', 'employee'])
export class GetCompanyStatusController {
  constructor(private useCase: DeleteInterruptionUseCase) {}

  @Get()
  async handle(
    @CurrentUser() user: UserPayload,
    @Param('id') id: string,
    @Param('interruptionId') interruptionId: string,
  ) {
    const result = await this.useCase.execute({
      userId: user.sub,
      companyId: user.company_id || id,
      interruptionId,
      provider: 'IFOOD',
    });

    if (result.isLeft()) {
      throw result.value;
    }

    return result.value;
  }
}
