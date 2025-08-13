import { ProcessIntegrationRequestUseCase } from '@/domain/application/use-cases/company/integration';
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

@Controller('/companies/:id/integrations/:provider')
@Roles(['admin'])
export class ProcessIntegrationRequestController {
  constructor(
    private readonly processIntegrationRequest: ProcessIntegrationRequestUseCase,
  ) {}

  @Post()
  @HttpCode(200)
  async processRequest(
    @Param('id') companyId: string,
    @Param('provider') provider: string,
    @Body(bodyValidationPipe) body: BodySchema,
  ) {
    const result = await this.processIntegrationRequest.execute({
      companyId,
      provider,
      action: body.action,
      params: body.params,
    });

    if (result.isLeft()) {
      throw result.value;
    }

    return result.value;
  }
}
