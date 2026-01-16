import { Entity } from '@/core/entities/entity';
import { UniqueEntityID } from '@/core/entities/unique-entity-id';
import { Optional } from '@/core/types/optional';

export interface MenuTheme {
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

export interface MenuProps {
  domain?: string | null;
  slug: string;
  theme: MenuTheme;
  companyId?: UniqueEntityID | null;
  logoId?: UniqueEntityID | null;
  smallLogoId?: UniqueEntityID | null;
  faviconId?: UniqueEntityID | null;
  createdAt: Date;
  updatedAt?: Date | null;
  deletedAt?: Date | null;
}

export class Menu extends Entity<MenuProps> {
  get isDeleted() {
    return !!this.props.deletedAt;
  }

  public toggle() {
    this.props.deletedAt = this.isDeleted ? null : new Date();
    this.touch();
  }

  static create(
    props: Optional<MenuProps, 'createdAt'>,
    id?: UniqueEntityID,
  ): Menu {
    const menu = new Menu(
      {
        ...props,
        createdAt: props.createdAt ?? new Date(),
      },
      id,
    );

    return menu;
  }
}
