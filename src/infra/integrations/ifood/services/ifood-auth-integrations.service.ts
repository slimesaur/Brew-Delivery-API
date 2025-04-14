import { AuthIntegration } from '@/domain/application/integrations';
import { Company } from '@/domain/enterprise/entities';
import { Injectable, Logger } from '@nestjs/common';
import axios from 'axios';

import { IFoodService } from '../auth/api.service';

@Injectable()
export class IFoodAuthIntegrations extends AuthIntegration {
  private readonly logger = new Logger(IFoodAuthIntegrations.name);

  constructor(private service: IFoodService) {
    super();
  }

  async configureCredentials(): Promise<boolean> {
    return true;
  }

  async isAuthenticated(company: Company): Promise<boolean> {
    const merchantId = company.get('ifoodId');

    if (!merchantId) return false;

    const uri = this.service.getPath('MERCHANT_STATUS', {
      merchantId,
    });

    try {
      await this.service.api.get(uri);

      return true;
    } catch (error) {
      if (axios.isAxiosError(error)) {
        this.logger.error(`Error fetching ${uri}: ${error.message}`);
        this.logger.error(
          `Error fetching ${uri}: ${JSON.stringify(error.response?.data || {})}`,
        );
        this.logger.error(`Error fetching ${uri}: ${error.response?.status}`);
      } else {
        this.logger.error(`Error fetching ${uri}`);

        this.logger.error(error);
      }

      return false;
    }
  }

  async authenticate(): Promise<boolean> {
    return await this.service.forceToken();
  }

  async generateAuthorizationUrl(): Promise<string> {
    return 'https://portal.ifood.com.br';
  }
}
