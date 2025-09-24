import { GetIntegrationsByProviderUseCase } from '@/domain/application/use-cases/company/integration';
import { Roles } from '@/infra/auth/roles';
import { CurrentUser, UserPayload } from '@/infra/http/decorators';
import { Controller, Get, Param } from '@nestjs/common';

@Controller('/integrations/:provider')
@Roles(['admin', 'employee'])
export class GetIntegrationsByProviderController {
  constructor(
    private readonly getIntegrationsByProvider: GetIntegrationsByProviderUseCase,
  ) {}

  @Get()
  async getByProvider(
    @Param('provider') provider: string,
    @CurrentUser() user: UserPayload,
  ) {
    const result = await this.getIntegrationsByProvider.execute({
      provider,
      userId: user.sub,
    });

    if (result.isLeft()) {
      throw result.value;
    }

    return {
      provider: result.value.provider,
      integrations: result.value.integrations.map((integration) => ({
        company_id: integration.companyId,
        company_name: integration.companyName,
        is_connected: integration.isConnected,
        connection_status: integration.connectionStatus,
        configuration: integration.configuration,
      })),
    };
  }
}
