import { IntegrationRepository } from '@/domain/application/repositories';
import { EnvService } from '@/infra/env/env.service';
import { Injectable, Logger } from '@nestjs/common';

import { BlingService } from '../auth/bling.service';

@Injectable()
export class BlingOauthCallbackService {
  private readonly logger = new Logger(BlingOauthCallbackService.name);
  private readonly EXPIRES_IN = 60;
  private readonly REDIRECT_URI: string;

  constructor(
    private envs: EnvService,
    private integrationRepository: IntegrationRepository,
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

      // state is the integrationId
      const integration = await this.integrationRepository.findById(state);

      if (!integration) {
        this.logger.warn(`No integration found for state: ${state}`);
        return this.REDIRECT_URI;
      }

      const credentials = integration.credentials();
      const expiresAt = new Date();

      expiresAt.setSeconds(expiresAt.getSeconds() + this.EXPIRES_IN);

      integration.updateCredentials({
        ...credentials,
        code,
        expiresAt,
      });

      await this.integrationRepository.save(integration);

      const companyId = integration.get('companyId')?.toString();

      if (!companyId) {
        this.logger.error(
          `No companyId found for integration with state: ${state}`,
        );
        return this.REDIRECT_URI;
      }

      const token = await this.api.getToken(integration.id.toString());

      if (!token.token) {
        this.logger.error(
          `Error getting token for company: ${companyId} and integration: ${state}`,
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
