import { IdentifyStorefrontUseCase } from '@/domain/application/use-cases';
import { Public } from '@/infra/auth/public';
import {
  Controller,
  Get,
  Headers,
  NotFoundException,
  Query,
} from '@nestjs/common';

function extractHost(origin?: string): string | undefined {
  if (!origin) return undefined;

  try {
    const url = new URL(origin);
    return url.host;
  } catch {
    return origin.replace(/^https?:\/\//, '').split('/')[0];
  }
}

@Controller('/menu/identify')
@Public()
export class IdentifyStorefrontController {
  constructor(private identifyStorefront: IdentifyStorefrontUseCase) {}

  @Get()
  async handle(
    @Headers('origin') origin?: string,
    @Query('slug') slug?: string,
    @Query('domain') domain?: string,
    @Query('company_id') companyId?: string,
  ) {
    const result = await this.identifyStorefront.execute({
      slug,
      domain: extractHost(domain),
      origin: extractHost(origin),
      companyId,
    });

    if (result.isLeft()) {
      throw new NotFoundException('Storefront configuration not found');
    }

    return result.value.storefront.toResponse();
  }
}
