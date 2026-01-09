import { AuthenticateIntegrationUseCase } from '@/domain/application/use-cases/company/integration';
import { Roles } from '@/infra/auth/roles';
import { Controller, HttpCode, Param, Post } from '@nestjs/common';

@Controller('/companies/:id/integrations')
@Roles(['admin'])
export class AuthenticateIntegrationController {
  constructor(
    private readonly authenticateIntegration: AuthenticateIntegrationUseCase,
  ) {}

  @Post(':integrationId/authenticate')
  @HttpCode(200)
  async authenticate(
    @Param('id') companyId: string,
    @Param('integrationId') integrationId: string,
  ) {
    const result = await this.authenticateIntegration.execute({
      integrationId,
      companyId,
    });

    if (result.isLeft()) {
      throw result.value;
    }

    return result.value;
  }
}
