import { GetIntegrationStatusUseCase } from '@/domain/application/use-cases/company/integration';
import { Roles } from '@/infra/auth/roles';
import { Controller, Get, Param } from '@nestjs/common';

@Controller('/companies/:id/integrations')
@Roles(['admin'])
export class GetIntegrationStatusController {
  constructor(
    private readonly getIntegrationStatus: GetIntegrationStatusUseCase,
  ) {}

  @Get(':integrationId/status')
  async getStatus(
    @Param('id') companyId: string,
    @Param('integrationId') integrationId: string,
  ) {
    const result = await this.getIntegrationStatus.execute({
      integrationId,
      companyId,
    });

    if (result.isLeft()) {
      throw result.value;
    }

    return {
      provider: result.value.provider,
      is_connected: result.value.isConnected,
      connection_status: result.value.connectionStatus,
      configuration: result.value.configuration,
    };
  }
}
