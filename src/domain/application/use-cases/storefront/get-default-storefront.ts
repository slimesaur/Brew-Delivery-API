import { Either, left, right } from '@/core/either';
import { ResourceNotFoundError } from '@/core/errors';
import { StorefrontDetails } from '@/domain/enterprise/entities/value-objects';
import { Injectable } from '@nestjs/common';

import { StorefrontsRepository } from '../../repositories';

type GetDefaultStorefrontUseCaseResponse = Either<
  ResourceNotFoundError,
  { storefront: StorefrontDetails }
>;

@Injectable()
export class GetDefaultStorefrontUseCase {
  constructor(private storefrontsRepository: StorefrontsRepository) {}

  async execute(): Promise<GetDefaultStorefrontUseCaseResponse> {
    const storefront = await this.storefrontsRepository.findGeneralConfig();

    if (!storefront) {
      return left(new ResourceNotFoundError('Storefront', 'default'));
    }

    return right({ storefront });
  }
}
