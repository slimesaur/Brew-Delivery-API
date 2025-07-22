import { MetadataRepository } from '@/domain/application/repositories';
import { Metadata } from '@/domain/enterprise/entities';
import { EnvService } from '@/infra/env/env.service';
import { Injectable, HttpStatus, Logger } from '@nestjs/common';
import * as crypto from 'crypto';

import { Events, IEventIFood } from '../dtos';

@Injectable()
export class IFoodWebhookService {
  private readonly logger = new Logger(IFoodWebhookService.name);
  private readonly METADATA_KEY = 'ifood-integration';
  private readonly METADATA_PROVIDER = 'ifood';

  constructor(
    private envService: EnvService,
    private metadataRepository: MetadataRepository,
  ) {}

  private getWebhookSecret(storeType: 'food' | 'grocery'): string {
    if (storeType === 'food') {
      return this.envService.get('IFOOD_FOOD_WEBHOOK_SECRET');
    } else {
      return this.envService.get('IFOOD_GROCERY_WEBHOOK_SECRET');
    }
  }

  private async getMetadata(
    companyId: string,
    merchantId: string,
  ): Promise<Metadata | undefined> {
    if (companyId) {
      const metadatas = await this.metadataRepository.find(
        this.METADATA_KEY,
        this.METADATA_PROVIDER,
        {
          company: companyId,
        },
      );

      if (metadatas?.length) return metadatas[0];
    }

    const metadatas = await this.metadataRepository.find(
      this.METADATA_KEY,
      this.METADATA_PROVIDER,
      {
        filter: {
          key: 'ifoodId',
          equal: merchantId,
        },
      },
    );

    return metadatas?.length ? metadatas[0] : undefined;
  }

  public async execute(
    body: unknown,
    rawBody?: Buffer,
    signature?: string,
  ): Promise<{
    status?: number;
    error?: string;
    event: IEventIFood;
    companyId: string;
  }> {
    const event = this.parseBody(body);
    const companyId = body!['company'];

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

    const metadata = await this.getMetadata(companyId, event.merchantId);

    if (!metadata) {
      return {
        status: HttpStatus.NOT_FOUND,
        error: 'Merchant ID not found',
        event: event,
        companyId,
      };
    }

    const { storeType } = metadata.get('meta');

    const isValid = this.validateSignature(rawBody, signature, storeType);

    if (!isValid.valid) {
      return {
        status: HttpStatus.UNAUTHORIZED,
        error: isValid.error,
        event: body as IEventIFood,
        companyId: metadata.get('companyId')!.toString(),
      };
    }

    return { event, companyId: metadata.get('companyId')!.toString() };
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
