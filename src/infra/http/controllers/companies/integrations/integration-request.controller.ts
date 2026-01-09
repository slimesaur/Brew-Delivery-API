import { ExecuteIntegrationRequestUseCase } from '@/domain/application/use-cases/company/integration';
import { Roles } from '@/infra/auth/roles';
import { ZodValidationPipe } from '@/infra/http/pipes';
import { Body, Controller, HttpCode, Param, Post } from '@nestjs/common';
import { z } from 'zod';

const bodySchema = z.object({
  action: z.string(),
  params: z.record(z.unknown()).optional(),
});

const bodyValidationPipe = new ZodValidationPipe(bodySchema);

type BodySchema = z.infer<typeof bodySchema>;

@Controller('/companies/:id/integrations')
@Roles(['admin'])
export class IntegrationRequestController {
  constructor(
    private readonly executeIntegrationRequest: ExecuteIntegrationRequestUseCase,
  ) {}

  @Post(':integrationId/request')
  @HttpCode(200)
  async processRequest(
    @Param('id') companyId: string,
    @Param('integrationId') integrationId: string,
    @Body(bodyValidationPipe) body: BodySchema,
  ) {
    const result = await this.executeIntegrationRequest.execute({
      integrationId,
      companyId,
      action: body.action,
      params: body.params,
    });

    if (result.isLeft()) {
      throw result.value;
    }

    return result.value;
  }
}
