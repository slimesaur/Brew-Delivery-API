import { UniqueEntityID } from '@/core/entities/unique-entity-id';
import { MenuDetails, MenuTheme } from '@/domain/enterprise/entities';
import {
  Menu as PrismaMenu,
  Attachment as PrismaAttachment,
} from '@prisma/client';

type PrismaMenuWithRelations = PrismaMenu & {
  logo?: PrismaAttachment | null;
  smallLogo?: PrismaAttachment | null;
  favicon?: PrismaAttachment | null;
};

export class PrismaMenuDetailsMapper {
  static toDomain(raw: PrismaMenuWithRelations): MenuDetails {
    return MenuDetails.create({
      menuId: new UniqueEntityID(raw.id),
      domain: raw.domain,
      slug: raw.slug,
      theme: (raw.theme as MenuTheme) ?? {},
      companyId: raw.company_id ? new UniqueEntityID(raw.company_id) : null,
      logoUrl: raw.logo?.url ?? null,
      smallLogoUrl: raw.smallLogo?.url ?? null,
      faviconUrl: raw.favicon?.url ?? null,
      createdAt: raw.created_at,
      updatedAt: raw.updated_at,
    });
  }
}
