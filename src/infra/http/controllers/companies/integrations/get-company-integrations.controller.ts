import { GetCompanyIntegrationsUseCase } from '@/domain/application/use-cases/company/integration';
import { Roles } from '@/infra/auth/roles';
import { Controller, Get, Param } from '@nestjs/common';

@Controller('/companies/:id/integrations')
@Roles(['admin'])
export class GetCompanyIntegrationsController {
  constructor(
    private readonly getCompanyIntegrations: GetCompanyIntegrationsUseCase,
  ) {}

  @Get()
  async getIntegrations(@Param('id') companyId: string) {
    const result = await this.getCompanyIntegrations.execute({ companyId });

    if (result.isLeft()) {
      throw result.value;
    }

    return result.value.integrations.map((i) => ({
      provider: i.provider,
      is_connected: i.isConnected,
      connection_status: i.connectionStatus,
      configuration: i.configuration,
    }));
  }
}
