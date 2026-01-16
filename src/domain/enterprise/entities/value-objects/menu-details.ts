import { UniqueEntityID } from '@/core/entities/unique-entity-id';
import { ValueObject } from '@/core/entities/value-object';

import { MenuTheme } from '../menu';

export interface MenuDetailsProps {
  menuId: UniqueEntityID;
  domain?: string | null;
  slug: string;
  theme: MenuTheme;
  companyId?: UniqueEntityID | null;
  logoUrl?: string | null;
  smallLogoUrl?: string | null;
  faviconUrl?: string | null;
  createdAt: Date;
  updatedAt?: Date | null;
}

export class MenuDetails extends ValueObject<MenuDetailsProps> {
  static create(props: MenuDetailsProps): MenuDetails {
    return new MenuDetails(props);
  }
}
