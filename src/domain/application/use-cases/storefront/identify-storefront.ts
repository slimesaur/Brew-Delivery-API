import { Either, left, right } from '@/core/either';
import { ResourceNotFoundError } from '@/core/errors/user-cases/resource-not-found-error';
import { StorefrontDetails } from '@/domain/enterprise/entities/value-objects';
import { Injectable } from '@nestjs/common';

import { StorefrontsRepository } from '../../repositories';

interface IdentifyStorefrontUseCaseRequest {
  slug?: string;
  domain?: string;
  origin?: string;
  companyId?: string;
}

type IdentifyStorefrontUseCaseResponse = Either<
  ResourceNotFoundError,
  { storefront: StorefrontDetails }
>;

@Injectable()
export class IdentifyStorefrontUseCase {
  constructor(private storefrontsRepository: StorefrontsRepository) {}

  async execute({
    slug,
    domain,
    origin,
    companyId,
  }: IdentifyStorefrontUseCaseRequest): Promise<IdentifyStorefrontUseCaseResponse> {
    const generalConfig = await this.storefrontsRepository.findGeneralConfig();

    let storefrontConfig: StorefrontDetails | null = null;

    if (companyId) {
      storefrontConfig =
        await this.storefrontsRepository.findByCompanyId(companyId);
    }

    if (!storefrontConfig) {
      storefrontConfig = await this.storefrontsRepository.findByIdentifier({
        slug,
        domain,
        origin,
      });
    }

    if (!storefrontConfig) storefrontConfig = generalConfig;

    if (!storefrontConfig) {
      return left(new ResourceNotFoundError('Storefront', 'identifier'));
    }

    let mergedStorefront = storefrontConfig;

    if (generalConfig) {
      mergedStorefront =
        StorefrontDetails.merge(storefrontConfig, generalConfig) ??
        storefrontConfig;
    }

    return right({ storefront: mergedStorefront });
  }
}
