import { GenerateIntegrationAuthUrlUseCase } from '@/domain/application/use-cases/company/integration';
import { Roles } from '@/infra/auth/roles';
import { ZodValidationPipe } from '@/infra/http/pipes';
import { Controller, Get, Param } from '@nestjs/common';
import { z } from 'zod';

const paramsSchema = z.object({
  id: z.string().uuid(),
  provider: z.enum([
    'ifood',
    'bling-orders',
    'bling-inventory',
    'foody-delivery',
  ]),
});

const paramsValidationPipe = new ZodValidationPipe(paramsSchema);

type ParamsSchema = z.infer<typeof paramsSchema>;

@Controller('/companies/:id/integrations/:provider/authorize')
@Roles(['admin'])
export class GenerateCompanyIntegrationAuthUrlController {
  constructor(
    private readonly generateIntegrationAuthUrl: GenerateIntegrationAuthUrlUseCase,
  ) {}

  @Get()
  async generateAuthUrl(@Param(paramsValidationPipe) params: ParamsSchema) {
    const result = await this.generateIntegrationAuthUrl.execute({
      companyId: params.id,
      provider: params.provider,
    });

    if (result.isLeft()) {
      throw result.value;
    }

    return {
      oauth_url: result.value.authUrl,
    };
  }
}
