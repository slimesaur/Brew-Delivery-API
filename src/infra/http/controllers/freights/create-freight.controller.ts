import { RegisterFreightUseCase } from '@/domain/application/use-cases';
import { Roles } from '@/infra/auth/roles';
import { CurrentUser, UserPayload } from '@/infra/http/decorators';
import { ZodValidationPipe } from '@/infra/http/pipes';
import { Body, Controller, HttpCode, Post } from '@nestjs/common';
import { z } from 'zod';

const bodySchema = z.object({
  base_value: z.coerce.number(),
  per_km_value: z.coerce.number(),
  max_distance: z.coerce.number(),
  other_values: z.record(z.coerce.number()).optional(),
  company_id: z.string().optional(),
});

const bodyValidationPipe = new ZodValidationPipe(bodySchema);

type BodySchema = z.infer<typeof bodySchema>;

@Controller('/freights')
@Roles(['admin'])
export class CreateFreightController {
  constructor(private registerFreight: RegisterFreightUseCase) {}

  @Post()
  @HttpCode(201)
  async handle(
    @Body(bodyValidationPipe) body: BodySchema,
    @CurrentUser() user: UserPayload,
  ) {
    const { base_value, max_distance, other_values, per_km_value, company_id } =
      body;

    const result = await this.registerFreight.execute({
      baseValue: base_value,
      maxDistance: max_distance,
      otherValues: other_values || {},
      perKmValue: per_km_value,
      companyId: user.roles.includes('admin')
        ? company_id || user.company_id
        : user.company_id,
      createdBy: user.sub,
    });

    if (result.isLeft()) {
      const error = result.value;

      throw error;
    }

    return result.value.freight;
  }
}
