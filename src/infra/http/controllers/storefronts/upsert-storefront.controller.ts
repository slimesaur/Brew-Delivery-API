import { UpsertStorefrontUseCase } from '@/domain/application/use-cases';
import { Roles } from '@/infra/auth/roles';
import { ZodValidationPipe } from '@/infra/http/pipes';
import { Body, Controller, HttpCode, Post } from '@nestjs/common';
import { z } from 'zod';

const themeSchema = z
  .object({
    name: z.string().optional(),
    primaryColor: z.string().optional(),
    secondaryColor: z.string().optional(),
    backgroundColor: z.string().optional(),
    textColor: z.string().optional(),
    contactPhone: z.string().optional(),
    contactEmail: z.string().email().optional(),
    contactWhatsapp: z.string().optional(),
    description: z.string().optional(),
  })
  .passthrough()
  .optional();

const bodySchema = z.object({
  company_id: z.string().uuid().nullable().optional(),
  domain: z.string().nullable().optional(),
  slug: z.string().optional(),
  theme: themeSchema,
  multi_store_enabled: z.boolean().optional(),
  logo_id: z.string().uuid().nullable().optional(),
  small_logo_id: z.string().uuid().nullable().optional(),
  favicon_id: z.string().uuid().nullable().optional(),
});

const bodyValidationPipe = new ZodValidationPipe(bodySchema);

type BodySchema = z.infer<typeof bodySchema>;

@Controller('/storefronts')
@Roles(['admin'])
export class UpsertStorefrontController {
  constructor(private useCase: UpsertStorefrontUseCase) {}

  @Post()
  @HttpCode(200)
  async handle(@Body(bodyValidationPipe) body: BodySchema) {
    const {
      company_id,
      domain,
      slug,
      theme,
      multi_store_enabled,
      logo_id,
      small_logo_id,
      favicon_id,
    } = body;

    const response = await this.useCase.execute({
      companyId: company_id ?? null,
      domain,
      slug,
      theme,
      multiStoreEnabled: multi_store_enabled,
      logoId: logo_id,
      smallLogoId: small_logo_id,
      faviconId: favicon_id,
    });

    if (response.isLeft()) {
      throw response.value;
    }

    const storefront = response.value.storefront;

    return {
      id: storefront.id.toString(),
      domain: storefront.get('domain') ?? null,
      slug: storefront.get('slug'),
      company_id: storefront.get('companyId')?.toString() ?? null,
      theme: storefront.get('theme'),
      multi_store_enabled: storefront.get('multiStoreEnabled') ?? false,
      logo_id: storefront.get('logoId')?.toString() ?? null,
      small_logo_id: storefront.get('smallLogoId')?.toString() ?? null,
      favicon_id: storefront.get('faviconId')?.toString() ?? null,
    };
  }
}
