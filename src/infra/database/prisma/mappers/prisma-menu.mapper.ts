import { UniqueEntityID } from '@/core/entities/unique-entity-id';
import { Menu, MenuProps, MenuTheme } from '@/domain/enterprise/entities';
import { resolveValue } from '@/utils/resolve-value';
import { Menu as PrismaMenu, Prisma } from '@prisma/client';

import { FieldMapping, Mapper } from './mapper';

export class PrismaMenuMapper extends Mapper<
  Menu,
  PrismaMenu,
  Prisma.MenuUncheckedCreateInput
> {
  protected fieldMappings: FieldMapping[] = [
    { domainKey: 'domain', prismaKey: 'domain', defaultPrisma: null },
    { domainKey: 'slug', prismaKey: 'slug' },
    {
      domainKey: 'theme',
      prismaKey: 'theme',
      parserDomain: (value) => (value as MenuTheme) ?? {},
    },
    {
      domainKey: 'companyId',
      prismaKey: 'company_id',
      defaultPrisma: null,
      parserDomain: (value) =>
        resolveValue(value, null, (v) => new UniqueEntityID(v)),
    },
    {
      domainKey: 'logoId',
      prismaKey: 'logo_id',
      defaultPrisma: null,
      parserDomain: (value) =>
        resolveValue(value, null, (v) => new UniqueEntityID(v)),
    },
    {
      domainKey: 'smallLogoId',
      prismaKey: 'small_logo_id',
      defaultPrisma: null,
      parserDomain: (value) =>
        resolveValue(value, null, (v) => new UniqueEntityID(v)),
    },
    {
      domainKey: 'faviconId',
      prismaKey: 'favicon_id',
      defaultPrisma: null,
      parserDomain: (value) =>
        resolveValue(value, null, (v) => new UniqueEntityID(v)),
    },
    { domainKey: 'createdAt', prismaKey: 'created_at' },
    { domainKey: 'updatedAt', prismaKey: 'updated_at' },
    { domainKey: 'deletedAt', prismaKey: 'deleted_at' },
  ];

  toDomain(raw: PrismaMenu): Menu {
    const props = {} as MenuProps;

    for (const field of this.fieldMappings) {
      props[field.domainKey] = this.parseField(raw, field);
    }

    return Menu.create(props, new UniqueEntityID(raw.id));
  }
}
