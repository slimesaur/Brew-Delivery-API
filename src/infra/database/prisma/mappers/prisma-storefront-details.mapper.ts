import { UniqueEntityID } from '@/core/entities/unique-entity-id';
import {
  StorefrontDetails,
  StorefrontTheme,
} from '@/domain/enterprise/entities';
import {
  Storefront as PrismaStorefront,
  Attachment as PrismaAttachment,
} from '@prisma/client';

type PrismaStorefrontWithRelations = PrismaStorefront & {
  logo?: PrismaAttachment | null;
  smallLogo?: PrismaAttachment | null;
  favicon?: PrismaAttachment | null;
};

export class PrismaStorefrontDetailsMapper {
  static toDomain(raw: PrismaStorefrontWithRelations): StorefrontDetails {
    return StorefrontDetails.create({
      storefrontId: new UniqueEntityID(raw.id),
      domain: raw.domain,
      slug: raw.slug,
      theme: (raw.theme as StorefrontTheme) ?? {},
      multiStoreEnabled: raw.multi_store_enabled ?? false,
      companyId: raw.company_id ? new UniqueEntityID(raw.company_id) : null,
      logoUrl: raw.logo?.url ?? null,
      smallLogoUrl: raw.smallLogo?.url ?? null,
      faviconUrl: raw.favicon?.url ?? null,
      createdAt: raw.created_at,
      updatedAt: raw.updated_at,
    });
  }
}
