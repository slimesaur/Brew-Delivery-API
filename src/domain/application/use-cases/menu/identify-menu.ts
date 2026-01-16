import { Either, left, right } from '@/core/either';
import { ResourceNotFoundError } from '@/core/errors/user-cases/resource-not-found-error';
import { MenuTheme } from '@/domain/enterprise/entities';
import { Injectable } from '@nestjs/common';

import { MenusRepository } from '../../repositories';

interface IdentifyMenuUseCaseRequest {
  slug?: string;
  domain?: string;
  origin?: string;
}

interface MergedMenuConfig {
  menuId: string;
  domain?: string | null;
  slug: string;
  theme: MenuTheme;
  companyId?: string | null;
  logoUrl?: string | null;
  smallLogoUrl?: string | null;
  faviconUrl?: string | null;
}

type IdentifyMenuUseCaseResponse = Either<
  ResourceNotFoundError,
  { menu: MergedMenuConfig }
>;

@Injectable()
export class IdentifyMenuUseCase {
  constructor(private menusRepository: MenusRepository) {}

  async execute({
    slug,
    domain,
    origin,
  }: IdentifyMenuUseCaseRequest): Promise<IdentifyMenuUseCaseResponse> {
    const menuConfig = await this.menusRepository.findByIdentifier({
      slug,
      domain,
      origin,
    });

    if (!menuConfig) {
      return left(new ResourceNotFoundError('Menu', 'identifier'));
    }

    let mergedTheme = menuConfig.props.theme;
    let mergedLogoUrl = menuConfig.props.logoUrl;
    let mergedSmallLogoUrl = menuConfig.props.smallLogoUrl;
    let mergedFaviconUrl = menuConfig.props.faviconUrl;

    if (menuConfig.props.companyId) {
      const generalConfig = await this.menusRepository.findGeneralConfig();

      if (generalConfig) {
        mergedTheme = {
          ...generalConfig.props.theme,
          ...menuConfig.props.theme,
        };
        mergedLogoUrl = menuConfig.props.logoUrl ?? generalConfig.props.logoUrl;
        mergedSmallLogoUrl =
          menuConfig.props.smallLogoUrl ?? generalConfig.props.smallLogoUrl;
        mergedFaviconUrl =
          menuConfig.props.faviconUrl ?? generalConfig.props.faviconUrl;
      }
    }

    return right({
      menu: {
        menuId: menuConfig.props.menuId.toString(),
        domain: menuConfig.props.domain,
        slug: menuConfig.props.slug,
        theme: mergedTheme,
        companyId: menuConfig.props.companyId?.toString() ?? null,
        logoUrl: mergedLogoUrl,
        smallLogoUrl: mergedSmallLogoUrl,
        faviconUrl: mergedFaviconUrl,
      },
    });
  }
}
