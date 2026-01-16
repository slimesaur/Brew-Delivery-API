import { GetMenuProductsUseCase } from '@/domain/application/use-cases';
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
export class GetMenuProductsController {
  constructor(private getMenuProducts: GetMenuProductsUseCase) {}

  @Get()
  async handle(
    @Param('companyId') companyId: string,
    @Query('categoryId') categoryId?: string,
  ) {
    const result = await this.getMenuProducts.execute({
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
      standardPrice: product.props.standardPrice.float,
      sequence: product.props.sequence,
      categoryId: product.props.categoryId?.toString() ?? null,
      imageUrl: product.props.attachmentUrl ?? null,
    }));
  }
}
