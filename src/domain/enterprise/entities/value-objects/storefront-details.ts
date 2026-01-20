import { UniqueEntityID } from '@/core/entities/unique-entity-id';
import { ValueObject } from '@/core/entities/value-object';

import { StorefrontTheme } from '../storefront';

export interface StorefrontDetailsProps {
  storefrontId: UniqueEntityID;
  domain?: string | null;
  slug: string;
  theme: StorefrontTheme;
  multiStoreEnabled?: boolean;
  companyId?: UniqueEntityID | null;
  logoUrl?: string | null;
  smallLogoUrl?: string | null;
  faviconUrl?: string | null;
  createdAt: Date;
  updatedAt?: Date | null;
}

export class StorefrontDetails extends ValueObject<StorefrontDetailsProps> {
  static create(props: StorefrontDetailsProps): StorefrontDetails {
    return new StorefrontDetails(props);
  }

  /**
   * Merges a company storefront with the global storefront.
   * Company storefront values override global values.
   */
  static merge(
    companyStorefront: StorefrontDetails | null,
    globalStorefront: StorefrontDetails | null,
  ): StorefrontDetails | null {
    if (!companyStorefront && !globalStorefront) {
      return null;
    }

    const base = globalStorefront ?? companyStorefront!;
    const override = companyStorefront;

    return StorefrontDetails.create({
      storefrontId: override?.props.storefrontId ?? base.props.storefrontId,
      domain: override?.props.domain ?? base.props.domain,
      slug: override?.props.slug ?? base.props.slug,
      theme: {
        ...(base.props.theme ?? {}),
        ...(override?.props.theme ?? {}),
      },
      multiStoreEnabled:
        override?.props.multiStoreEnabled ??
        base.props.multiStoreEnabled ??
        false,
      companyId: override?.props.companyId ?? base.props.companyId,
      logoUrl: override?.props.logoUrl ?? base.props.logoUrl ?? null,
      smallLogoUrl:
        override?.props.smallLogoUrl ?? base.props.smallLogoUrl ?? null,
      faviconUrl: override?.props.faviconUrl ?? base.props.faviconUrl ?? null,
      createdAt: override?.props.createdAt ?? base.props.createdAt,
      updatedAt: override?.props.updatedAt ?? base.props.updatedAt,
    });
  }

  /**
   * Converts to API response format (snake_case).
   */
  toResponse() {
    return {
      storefront_id: this.props.storefrontId.toString(),
      domain: this.props.domain ?? null,
      slug: this.props.slug,
      theme: this.props.theme,
      multi_store_enabled: this.props.multiStoreEnabled ?? false,
      company_id: this.props.companyId?.toString() ?? null,
      logo_url: this.props.logoUrl ?? null,
      small_logo_url: this.props.smallLogoUrl ?? null,
      favicon_url: this.props.faviconUrl ?? null,
    };
  }
}
