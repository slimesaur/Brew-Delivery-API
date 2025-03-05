import { EditFreightUseCase } from '@/domain/application/use-cases';
import { Roles } from '@/infra/auth/roles';
import { CurrentUser, UserPayload } from '@/infra/http/decorators';
import { ZodValidationPipe } from '@/infra/http/pipes';
import { Controller, HttpCode, Param, Body, Patch } from '@nestjs/common';
import { z } from 'zod';

const bodySchema = z.object({
  base_value: z.coerce.number().optional(),
  per_km_value: z.coerce.number().optional(),
  max_distance: z.coerce.number().optional(),
  other_values: z.record(z.coerce.number()).optional(),
});

const bodyValidationPipe = new ZodValidationPipe(bodySchema);

type BodySchema = z.infer<typeof bodySchema>;

@Controller('/freights/:id')
@Roles(['admin'])
export class EditFreightController {
  constructor(private useCase: EditFreightUseCase) {}

  @Patch()
  @HttpCode(200)
  async handle(
    @Body(bodyValidationPipe) body: BodySchema,
    @CurrentUser() user: UserPayload,
    @Param('id') id: string,
  ) {
    const { base_value, max_distance, other_values, per_km_value } = body;

    const response = await this.useCase.execute({
      freightId: id,
      updatedBy: user.sub,
      baseValue: base_value,
      maxDistance: max_distance,
      otherValues: other_values,
      perKmValue: per_km_value,
    });

    if (response.isLeft()) {
      throw response.value;
    }

    return response.value.freight;
  }
}
