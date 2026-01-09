import { CreateCompanyIntegrationUseCase } from '@/domain/application/use-cases/company/integration';
import { Integration } from '@/domain/enterprise/entities/integration';
import { Roles } from '@/infra/auth/roles';
import { ZodValidationPipe } from '@/infra/http/pipes';
import { Body, Controller, HttpCode, Param, Post } from '@nestjs/common';
import { z } from 'zod';

const bodySchema = z.object({
  name: z.string().min(1),
  provider: z.string().min(1),
  credentials: z.record(z.unknown()),
  external_id: z.string().optional(),
});

const bodyValidationPipe = new ZodValidationPipe(bodySchema);

type BodySchema = z.infer<typeof bodySchema>;

@Controller('/companies/:id/integrations')
@Roles(['admin'])
export class CreateIntegrationController {
  constructor(
    private readonly createCompanyIntegration: CreateCompanyIntegrationUseCase,
  ) {}

  @Post()
  @HttpCode(201)
  async createIntegration(
    @Param('id') companyId: string,
    @Body(bodyValidationPipe) body: BodySchema,
  ) {
    const result = await this.createCompanyIntegration.execute({
      companyId,
      name: body.name,
      provider: body.provider,
      credentials: body.credentials,
      externalId: body.external_id,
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
      created_at: integration.get('createdAt'),
    };
  }
}
