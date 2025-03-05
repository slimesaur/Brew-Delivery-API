import { RegisterProductProductUseCase } from '@/domain/application/use-cases';
import { Roles } from '@/infra/auth/roles';
import { CurrentUser, UserPayload } from '@/infra/http/decorators';
import { ZodValidationPipe } from '@/infra/http/pipes';
import { Body, Controller, Post } from '@nestjs/common';
import { z } from 'zod';

const bodySchema = z.object({
  product_template_id: z.string(),
  price: z.coerce.number(),
  metadata: z.record(z.any()).optional(),
  active: z.boolean().optional(),
});

const bodyValidationPipe = new ZodValidationPipe(bodySchema);

type BodySchema = z.infer<typeof bodySchema>;

@Controller('/product-products')
@Roles(['employee'])
export class CreateProductProductController {
  constructor(private registerProductProduct: RegisterProductProductUseCase) {}

  @Post()
  async handle(
    @Body(bodyValidationPipe) body: BodySchema,
    @CurrentUser() user: UserPayload,
  ) {
    const { price, product_template_id, metadata, active } = body;

    const result = await this.registerProductProduct.execute({
      companyId: user.company_id || '',
      price,
      productTemplateId: product_template_id,
      metadata,
      active,
    });

    if (result.isLeft()) {
      throw result.value;
    }

    return result.value.productProduct;
  }
}
