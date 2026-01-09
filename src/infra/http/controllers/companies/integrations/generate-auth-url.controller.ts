import {
  GetIntegrationByIdUseCase,
  GenerateIntegrationAuthUrlUseCase,
} from '@/domain/application/use-cases/company/integration';
import { Roles } from '@/infra/auth/roles';
import { Controller, Get, Param } from '@nestjs/common';

@Controller('/companies/:id/integrations')
@Roles(['admin'])
export class GenerateAuthUrlController {
  constructor(
    private readonly getIntegrationById: GetIntegrationByIdUseCase,
    private readonly generateIntegrationAuthUrl: GenerateIntegrationAuthUrlUseCase,
  ) {}

  @Get(':integrationId/auth-url')
  async generateAuthUrl(
    @Param('id') companyId: string,
    @Param('integrationId') integrationId: string,
  ) {
    const integrationResult = await this.getIntegrationById.execute({
      integrationId,
      companyId,
    });

    if (integrationResult.isLeft()) {
      throw integrationResult.value;
    }

    const integration = integrationResult.value.integration;

    const result = await this.generateIntegrationAuthUrl.execute({
      companyId,
      provider: integration.get('provider'),
    });

    if (result.isLeft()) {
      throw result.value;
    }

    return {
      oauth_url: result.value.authUrl,
    };
  }
}
