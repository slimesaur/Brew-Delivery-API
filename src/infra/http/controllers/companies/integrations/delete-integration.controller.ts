import { DeleteCompanyIntegrationUseCase } from '@/domain/application/use-cases/company/integration';
import { Roles } from '@/infra/auth/roles';
import { Controller, Delete, HttpCode, Param } from '@nestjs/common';

@Controller('/companies/:id/integrations')
@Roles(['admin'])
export class DeleteIntegrationController {
  constructor(
    private readonly deleteCompanyIntegration: DeleteCompanyIntegrationUseCase,
  ) {}

  @Delete(':integrationId')
  @HttpCode(204)
  async deleteIntegration(
    @Param('id') companyId: string,
    @Param('integrationId') integrationId: string,
  ) {
    const result = await this.deleteCompanyIntegration.execute({
      integrationId,
      companyId,
    });

    if (result.isLeft()) {
      throw result.value;
    }

    return null;
  }
}
