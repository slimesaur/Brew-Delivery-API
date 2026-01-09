import { IntegrationRepository } from '@/domain/application/repositories';
import { Integration } from '@/domain/enterprise/entities';
import { EnvService } from '@/infra/env/env.service';
import { Injectable, HttpStatus, Logger } from '@nestjs/common';
import * as crypto from 'crypto';

import { Events, IEventIFood } from '../dtos';
import { IFoodCredentials } from './ifood-auth-integrations.service';

interface WebhookResult {
  status?: number;
  error?: string;
  event: IEventIFood;
  companyId: string;
  integrationId?: string;
}

@Injectable()
export class IFoodWebhookService {
  private readonly logger = new Logger(IFoodWebhookService.name);

  constructor(
    private envService: EnvService,
    private integrationRepository: IntegrationRepository,
  ) {}

  private getWebhookSecret(storeType: 'food' | 'grocery'): string {
    if (storeType === 'food') {
      return this.envService.get('IFOOD_FOOD_WEBHOOK_SECRET');
    } else {
      return this.envService.get('IFOOD_GROCERY_WEBHOOK_SECRET');
    }
  }

  private async getIntegration(
    companyId: string,
    merchantId: string,
  ): Promise<Integration | null> {
    // Primary lookup: by merchantId (external_id) in Integration table
    const byExternalId = await this.integrationRepository.findByExternalId(
      merchantId,
      'ifood',
    );

    if (byExternalId) {
      return byExternalId;
    }

    // Secondary lookup: by company if hint provided
    if (companyId) {
      const integrations =
        await this.integrationRepository.findByCompanyAndProvider(
          companyId,
          'ifood',
        );

      if (integrations.length > 0) {
        // If multiple integrations, try to find one matching the merchantId
        const matching = integrations.find((i) => {
          const creds = i.credentials<IFoodCredentials>();
          return creds.ifoodId === merchantId;
        });

        if (matching) return matching;

        // Otherwise return the first active one
        return integrations[0];
      }
    }

    return null;
  }

  public async execute(
    body: unknown,
    rawBody?: Buffer,
    signature?: string,
  ): Promise<WebhookResult> {
    const event = this.parseBody(body);
    const companyIdHint = (body as Record<string, unknown>)?.company as string;

    if (!event) {
      return {
        status: HttpStatus.BAD_REQUEST,
        error: 'Missing code, fullCode and id in body',
        event: body as IEventIFood,
        companyId: '',
      };
    }

    if (event.code === Events.KEEPALIVE) {
      this.logger.log('Keepalive event received');
      return { status: HttpStatus.ACCEPTED, event, companyId: '' };
    }

    const integration = await this.getIntegration(
      companyIdHint,
      event.merchantId,
    );

    if (!integration) {
      return {
        status: HttpStatus.NOT_FOUND,
        error: 'Merchant ID not found',
        event: event,
        companyId: companyIdHint || '',
      };
    }

    const credentials = integration.credentials<IFoodCredentials>();
    const storeType = credentials.storeType || 'food';

    const isValid = this.validateSignature(rawBody, signature, storeType);

    if (!isValid.valid) {
      return {
        status: HttpStatus.UNAUTHORIZED,
        error: isValid.error,
        event: body as IEventIFood,
        companyId: integration.get('companyId').toString(),
        integrationId: integration.id.toString(),
      };
    }

    return {
      event,
      companyId: integration.get('companyId').toString(),
      integrationId: integration.id.toString(),
    };
  }

  private parseBody(body: unknown): IEventIFood | null {
    const parsed = body as IEventIFood;

    if (parsed.code && parsed.fullCode && parsed.id) return parsed;

    return null;
  }

  private validateSignature(
    payload?: Buffer,
    signature?: string,
    storeType: 'food' | 'grocery' = 'food',
  ): { valid: boolean; error?: string } {
    try {
      if (!signature) throw new Error('Missing signature');
      if (!payload) throw new Error('Missing raw body');

      const secret = this.getWebhookSecret(storeType);
      const hmac = crypto.createHmac('sha256', secret);
      hmac.update(payload);
      const calculatedSignature = hmac.digest('hex');

      const valid = crypto.timingSafeEqual(
        Buffer.from(calculatedSignature, 'hex'),
        Buffer.from(signature, 'hex'),
      );

      return { valid, error: valid ? undefined : 'Invalid signature' };
    } catch (error: any) {
      this.logger.error(`Error validating signature: ${error}`);

      return { valid: false, error: error.message };
    }
  }
}
