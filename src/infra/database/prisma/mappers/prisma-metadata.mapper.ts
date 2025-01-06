import { UniqueEntityID } from '@/core/entities/unique-entity-id';
import { Metadata } from '@/domain/enterprise/entities';
import { resolveValue } from '@/utils/resolve-value';
import { Metadata as PrismaMetadata, Prisma } from '@prisma/client';

export class PrismaMetadataMapper {
  static toDomain(raw: PrismaMetadata): Metadata {
    return Metadata.create(
      {
        code: raw.code,
        meta: (raw.meta || {}) as Record<string, any>,
        provider: raw.provider,
        createdAt: raw.created_at,
        expiresAt: raw.expires_at || undefined,
        companyId: resolveValue(
          raw.company_id,
          null,
          (id) => new UniqueEntityID(id),
        ),
      },
      new UniqueEntityID(raw.id),
    );
  }

  static toPrisma(metadata: Metadata): Prisma.MetadataUncheckedCreateInput {
    return {
      id: metadata.id.toString(),
      code: metadata.get('code'),
      meta: metadata.get('meta'),
      provider: metadata.get('provider'),
      company_id: metadata.get('companyId')?.toString() || null,
      created_at: metadata.get('createdAt'),
      expires_at: metadata.get('expiresAt'),
    };
  }
}
