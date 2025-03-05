import { EditProductProductUseCase } from '@/domain/application/use-cases';
import { Roles } from '@/infra/auth/roles';
import { ZodValidationPipe } from '@/infra/http/pipes';
import { Controller, HttpCode, Param, Body, Patch } from '@nestjs/common';
import { z } from 'zod';

const bodySchema = z.object({
  price: z.coerce.number().optional(),
  metadata: z.record(z.any()).optional(),
  active: z.boolean().optional(),
});

const bodyValidationPipe = new ZodValidationPipe(bodySchema);

type BodySchema = z.infer<typeof bodySchema>;

@Controller('/product-products/:id')
@Roles(['employee'])
export class EditProductProductController {
  constructor(private useCase: EditProductProductUseCase) {}

  @Patch()
  @HttpCode(200)
  async handle(
    @Body(bodyValidationPipe) body: BodySchema,
    @Param('id') id: string,
  ) {
    const { active, metadata, price } = body;

    const response = await this.useCase.execute({
      productProductId: id,
      price,
      active,
      metadata,
    });

    if (response.isLeft()) {
      throw response.value;
    }

    return response.value.productProduct;
  }
}
