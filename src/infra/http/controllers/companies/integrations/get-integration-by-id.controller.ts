import { GetIntegrationByIdUseCase } from '@/domain/application/use-cases/company/integration';
import { Integration } from '@/domain/enterprise/entities/integration';
import { Roles } from '@/infra/auth/roles';
import { Controller, Get, Param } from '@nestjs/common';

@Controller('/companies/:id/integrations')
@Roles(['admin'])
export class GetIntegrationByIdController {
  constructor(private readonly getIntegrationById: GetIntegrationByIdUseCase) {}

  @Get(':integrationId')
  async getIntegration(
    @Param('id') companyId: string,
    @Param('integrationId') integrationId: string,
  ) {
    const result = await this.getIntegrationById.execute({
      integrationId,
      companyId,
    });

    if (result.isLeft()) {
      throw result.value;
    }

    return this.toPresenter(result.value.integration);
  }

  private toPresenter(integration: Integration) {
    return {
      id: integration.id.toString(),
      name: integration.get('name'),
      provider: integration.get('provider'),
      status: integration.get('status'),
      external_id: integration.get('externalId'),
      credentials: this.maskCredentials(integration.credentials()),
      is_active: integration.isActive(),
      expires_at: integration.get('expiresAt'),
      created_at: integration.get('createdAt'),
      updated_at: integration.get('updatedAt'),
    };
  }

  private maskCredentials(
    credentials: Record<string, any>,
  ): Record<string, any> {
    const masked = { ...credentials };
    const sensitiveKeys = ['clientSecret', 'refreshToken', 'token', 'webhook'];

    for (const key of sensitiveKeys) {
      if (masked[key] && typeof masked[key] === 'string') {
        const value = masked[key];
        if (value.length > 8) {
          masked[key] = value.slice(0, 4) + '****' + value.slice(-4);
        } else {
          masked[key] = '****';
        }
      }
    }

    return masked;
  }
}
