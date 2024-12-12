import { EnvService } from '@/infra/env/env.service';
import { Injectable, HttpStatus, Logger } from '@nestjs/common';
import * as crypto from 'crypto';

import { IEventIFood } from '../dtos';

@Injectable()
export class IFoodWebhookService {
  private readonly logger = new Logger(IFoodWebhookService.name);

  private readonly secret: string;
  constructor(private envService: EnvService) {
    this.secret = this.envService.get('IFOOD_WEBHOOK_SECRET');
  }

  public async execute(
    body: unknown,
    rawBody?: Buffer,
    signature?: string,
  ): Promise<{
    status?: number;
    error?: string;
    event: IEventIFood;
  }> {
    const isValid = this.validateSignature(rawBody, signature);

    if (!isValid.valid) {
      return {
        status: HttpStatus.UNAUTHORIZED,
        error: isValid.error,
        event: body as IEventIFood,
      };
    }

    const event = this.parseBody(body);

    if (!event) {
      return {
        status: HttpStatus.BAD_REQUEST,
        error: 'Missing code, fullCode and id in body',
        event: body as IEventIFood,
      };
    }

    return { event };
  }

  private parseBody(body: unknown): IEventIFood | null {
    const parsed = body as IEventIFood;

    if (parsed.code && parsed.fullCode && parsed.id) return parsed;

    return null;
  }

  private validateSignature(
    payload?: Buffer,
    signature?: string,
  ): { valid: boolean; error?: string } {
    try {
      if (!signature) throw new Error('Missing signature');
      if (!payload) throw new Error('Missing raw body');

      const hmac = crypto.createHmac('sha256', this.secret);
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
