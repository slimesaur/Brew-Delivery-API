import { MetadataRepository } from '@/domain/application/repositories';
import { EnvService } from '@/infra/env/env.service';
import { Injectable, Logger } from '@nestjs/common';

import { BlingService } from '../auth/bling.service';
import { METADATA_KEY_INVENTORY, BlingAccountType } from '../dtos';

@Injectable()
export class BlingOauthCallbackService {
  private readonly logger = new Logger(BlingOauthCallbackService.name);
  private readonly EXPIRES_IN = 60;
  private readonly REDIRECT_URI: string;

  constructor(
    private envs: EnvService,
    private metadataRepository: MetadataRepository,
    private api: BlingService,
  ) {
    this.REDIRECT_URI = this.envs.get('APP_VIEW_URL');
  }

  public async execute(state?: string, code?: string): Promise<string> {
    try {
      if (!state || !code) {
        this.logger.warn(`No state or code provided: ${state} - ${code}`);
        return this.REDIRECT_URI;
      }

      const metadata = await this.metadataRepository.findById(state);

      if (!metadata) {
        this.logger.warn(`No metadata found for state: ${state}`);
        return this.REDIRECT_URI;
      }

      const meta = metadata.get('meta');
      const expiresAt = new Date();

      expiresAt.setSeconds(expiresAt.getSeconds() + this.EXPIRES_IN);

      metadata.update({
        meta: {
          ...meta,
          code,
          expiresAt: expiresAt.getTime(),
        },
      });

      await this.metadataRepository.save(metadata);

      const companyId = metadata.get('companyId')?.toString();

      if (!companyId) {
        this.logger.error(
          `No companyId found for metadata with state: ${state}`,
        );
        return this.REDIRECT_URI;
      }

      // Determine account type from metadata code
      const metadataCode = metadata.get('code');
      let accountType: BlingAccountType = 'orders';

      if (metadataCode === METADATA_KEY_INVENTORY) {
        accountType = 'inventory';
      }

      const token = await this.api.getToken(companyId, accountType);

      if (!token.token) {
        this.logger.error(
          `Error getting token for company: ${companyId} and state: ${state}`,
        );
        return this.REDIRECT_URI;
      }

      return this.REDIRECT_URI + `/lojas/${companyId}/integracoes`;
    } catch (error) {
      this.logger.error(`Unexpected error getting token for state: ${state}`);
      this.logger.error(error);
      return this.REDIRECT_URI;
    }
  }
}
