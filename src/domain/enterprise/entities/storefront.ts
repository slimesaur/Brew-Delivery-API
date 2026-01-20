import { Entity } from '@/core/entities/entity';
import { UniqueEntityID } from '@/core/entities/unique-entity-id';
import { Optional } from '@/core/types/optional';

export interface StorefrontTheme {
  name?: string;
  primaryColor?: string;
  secondaryColor?: string;
  backgroundColor?: string;
  textColor?: string;
  contactPhone?: string;
  contactEmail?: string;
  contactWhatsapp?: string;
  description?: string;
  [key: string]: unknown;
}

export interface StorefrontProps {
  domain?: string | null;
  slug: string;
  theme: StorefrontTheme;
  multiStoreEnabled?: boolean;
  companyId?: UniqueEntityID | null;
  logoId?: UniqueEntityID | null;
  smallLogoId?: UniqueEntityID | null;
  faviconId?: UniqueEntityID | null;
  createdAt: Date;
  updatedAt?: Date | null;
  deletedAt?: Date | null;
}

export class Storefront extends Entity<StorefrontProps> {
  get isDeleted() {
    return !!this.props.deletedAt;
  }

  public toggle() {
    this.props.deletedAt = this.isDeleted ? null : new Date();
    this.touch();
  }

  static create(
    props: Optional<StorefrontProps, 'createdAt'>,
    id?: UniqueEntityID,
  ): Storefront {
    const storefront = new Storefront(
      {
        ...props,
        createdAt: props.createdAt ?? new Date(),
      },
      id,
    );

    return storefront;
  }
}
