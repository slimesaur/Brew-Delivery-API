import { ConfigureCompanyIntegrationUseCase } from '@/domain/application/use-cases/company/integration';
import { Roles } from '@/infra/auth/roles';
import { ZodValidationPipe } from '@/infra/http/pipes';
import { Body, Controller, HttpCode, Param, Post } from '@nestjs/common';
import { z } from 'zod';

const bodySchema = z.object({
  provider: z.enum([
    'ifood',
    'bling-orders',
    'bling-inventory',
    'foody-delivery',
  ]),
  configuration: z.record(z.unknown()),
});

const bodyValidationPipe = new ZodValidationPipe(bodySchema);

type BodySchema = z.infer<typeof bodySchema>;

@Controller('/companies/:id/integrations')
@Roles(['admin'])
export class CreateCompanyIntegrationsController {
  constructor(
    private readonly configureCompanyIntegration: ConfigureCompanyIntegrationUseCase,
  ) {}

  @Post()
  @HttpCode(200)
  async configureIntegration(
    @Param('id') companyId: string,
    @Body(bodyValidationPipe) body: BodySchema,
  ) {
    const result = await this.configureCompanyIntegration.execute({
      companyId,
      provider: body.provider,
      configuration: body.configuration,
    });

    if (result.isLeft()) {
      throw result.value;
    }

    return { success: result.value.success };
  }
}
