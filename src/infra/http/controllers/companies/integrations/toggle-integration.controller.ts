import { ToggleCompanyIntegrationUseCase } from '@/domain/application/use-cases/company/integration';
import { Roles } from '@/infra/auth/roles';
import { Controller, Param, Post } from '@nestjs/common';

@Controller('/companies/:id/integrations/:integrationId/toggle')
@Roles(['admin'])
export class ToggleIntegrationController {
  constructor(
    private readonly toggleCompanyIntegration: ToggleCompanyIntegrationUseCase,
  ) {}

  @Post()
  async handle(
    @Param('id') companyId: string,
    @Param('integrationId') integrationId: string,
  ) {
    const result = await this.toggleCompanyIntegration.execute({
      integrationId,
      companyId,
    });

    if (result.isLeft()) {
      throw result.value;
    }

    return result.value.integration;
  }
}
