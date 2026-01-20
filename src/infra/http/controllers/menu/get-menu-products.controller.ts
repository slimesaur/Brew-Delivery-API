import { GetStorefrontProductsUseCase } from '@/domain/application/use-cases';
import { Public } from '@/infra/auth/public';
import {
  Controller,
  Get,
  NotFoundException,
  Param,
  Query,
} from '@nestjs/common';

@Controller('/menu/:companyId/products')
@Public()
export class GetStorefrontProductsController {
  constructor(private getStorefrontProducts: GetStorefrontProductsUseCase) {}

  @Get()
  async handle(
    @Param('companyId') companyId: string,
    @Query('categoryId') categoryId?: string,
  ) {
    const result = await this.getStorefrontProducts.execute({
      companyId,
      categoryId,
    });

    if (result.isLeft()) {
      throw new NotFoundException('Company not found');
    }

    return result.value.products.map((product) => ({
      id: product.props.id.toString(),
      name: product.props.name,
      description: product.props.description,
      sku: product.props.sku,
      price: product.currentPrice.float,
      standard_price: product.props.standardPrice.float,
      sequence: product.props.sequence,
      category_id: product.props.categoryId?.toString() ?? null,
      image_url: product.props.attachmentUrl ?? null,
    }));
  }
}
