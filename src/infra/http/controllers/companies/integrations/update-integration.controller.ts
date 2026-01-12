import { UpdateCompanyIntegrationUseCase } from '@/domain/application/use-cases/company/integration';
import {
  Integration,
  IntegrationStatus,
} from '@/domain/enterprise/entities/integration';
import { Roles } from '@/infra/auth/roles';
import { ZodValidationPipe } from '@/infra/http/pipes';
import { Body, Controller, HttpCode, Param, Put } from '@nestjs/common';
import { z } from 'zod';

const bodySchema = z.object({
  name: z.string().min(1).optional(),
  credentials: z.record(z.unknown()).optional(),
  external_id: z.string().optional().nullable(),
  status: z.enum(['ACTIVE', 'INACTIVE', 'EXPIRED', 'ERROR']).optional(),
});

const bodyValidationPipe = new ZodValidationPipe(bodySchema);

type BodySchema = z.infer<typeof bodySchema>;

@Controller('/companies/:id/integrations')
@Roles(['admin'])
export class UpdateIntegrationController {
  constructor(
    private readonly updateCompanyIntegration: UpdateCompanyIntegrationUseCase,
  ) {}

  @Put(':integrationId')
  @HttpCode(200)
  async updateIntegration(
    @Param('id') companyId: string,
    @Param('integrationId') integrationId: string,
    @Body(bodyValidationPipe) body: BodySchema,
  ) {
    const result = await this.updateCompanyIntegration.execute({
      integrationId,
      companyId,
      name: body.name,
      credentials: body.credentials,
      externalId: body.external_id === null ? undefined : body.external_id,
      status: body.status as IntegrationStatus | undefined,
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
      is_active: integration.isActive(),
      updated_at: integration.get('updatedAt'),
    };
  }
}
