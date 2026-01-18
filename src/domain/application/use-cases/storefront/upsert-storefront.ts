import { Either, left, right } from '@/core/either';
import { UniqueEntityID } from '@/core/entities/unique-entity-id';
import { ResourceNotFoundError } from '@/core/errors';
import { Storefront, StorefrontTheme } from '@/domain/enterprise/entities';
import { Injectable } from '@nestjs/common';

import {
  AttachmentsRepository,
  StorefrontsRepository,
} from '../../repositories';

interface UpsertStorefrontUseCaseRequest {
  companyId?: string | null;
  domain?: string | null;
  slug?: string;
  theme?: StorefrontTheme;
  multiStoreEnabled?: boolean;
  logoId?: string | null;
  smallLogoId?: string | null;
  faviconId?: string | null;
}

type UpsertStorefrontUseCaseResponse = Either<
  ResourceNotFoundError,
  { storefront: Storefront }
>;

@Injectable()
export class UpsertStorefrontUseCase {
  constructor(
    private storefrontsRepository: StorefrontsRepository,
    private attachmentsRepository: AttachmentsRepository,
  ) {}

  async execute({
    companyId,
    domain,
    slug,
    theme,
    multiStoreEnabled,
    logoId,
    smallLogoId,
    faviconId,
  }: UpsertStorefrontUseCaseRequest): Promise<UpsertStorefrontUseCaseResponse> {
    let storefront: Storefront | null = null;

    if (companyId) {
      const storefrontDetails =
        await this.storefrontsRepository.findByCompanyId(companyId);
      if (storefrontDetails) {
        storefront = await this.storefrontsRepository.findById(
          storefrontDetails.props.storefrontId.toString(),
        );
      }
    } else {
      const storefrontDetails =
        await this.storefrontsRepository.findGeneralConfig();
      if (storefrontDetails) {
        storefront = await this.storefrontsRepository.findById(
          storefrontDetails.props.storefrontId.toString(),
        );
      }
    }

    if (logoId) {
      const logo = await this.attachmentsRepository.findById(logoId);
      if (!logo) {
        return left(new ResourceNotFoundError('Attachment', logoId));
      }
    }

    if (smallLogoId) {
      const smallLogo = await this.attachmentsRepository.findById(smallLogoId);
      if (!smallLogo) {
        return left(new ResourceNotFoundError('Attachment', smallLogoId));
      }
    }

    if (faviconId) {
      const favicon = await this.attachmentsRepository.findById(faviconId);
      if (!favicon) {
        return left(new ResourceNotFoundError('Attachment', faviconId));
      }
    }

    if (storefront) {
      storefront.update({
        domain: domain !== undefined ? domain : storefront.get('domain'),
        slug: slug ?? storefront.get('slug'),
        theme: theme ?? storefront.get('theme'),
        multiStoreEnabled:
          multiStoreEnabled ?? storefront.get('multiStoreEnabled'),
        logoId:
          logoId !== undefined
            ? logoId
              ? new UniqueEntityID(logoId)
              : null
            : storefront.get('logoId'),
        smallLogoId:
          smallLogoId !== undefined
            ? smallLogoId
              ? new UniqueEntityID(smallLogoId)
              : null
            : storefront.get('smallLogoId'),
        faviconId:
          faviconId !== undefined
            ? faviconId
              ? new UniqueEntityID(faviconId)
              : null
            : storefront.get('faviconId'),
      });

      await this.storefrontsRepository.save(storefront);
    } else {
      const storefrontSlug =
        slug ?? (companyId ? `company-${companyId}` : 'default');

      storefront = Storefront.create({
        domain: domain ?? null,
        slug: storefrontSlug,
        companyId: companyId ? new UniqueEntityID(companyId) : null,
        theme: theme ?? {},
        multiStoreEnabled: multiStoreEnabled ?? false,
        logoId: logoId ? new UniqueEntityID(logoId) : null,
        smallLogoId: smallLogoId ? new UniqueEntityID(smallLogoId) : null,
        faviconId: faviconId ? new UniqueEntityID(faviconId) : null,
      });

      await this.storefrontsRepository.create(storefront);
    }

    return right({ storefront });
  }
}
