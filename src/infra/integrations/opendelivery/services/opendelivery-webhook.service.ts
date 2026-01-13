import { IntegrationRepository } from '@/domain/application/repositories';
import { Integration } from '@/domain/enterprise/entities';
import { Injectable, HttpStatus, Logger } from '@nestjs/common';
import * as crypto from 'crypto';

import { OpenDeliveryCredentials } from '../auth/api.service';
import { OpenDeliveryConfigService, getProviderConfig } from '../configs';
import { IOpenDeliveryEvent } from '../dtos';

interface WebhookResult {
  status?: number;
  error?: string;
  event: IOpenDeliveryEvent;
  companyId: string;
  integrationId?: string;
}

@Injectable()
export class OpenDeliveryWebhookService {
  private readonly logger = new Logger(OpenDeliveryWebhookService.name);

  constructor(
    private configService: OpenDeliveryConfigService,
    private integrationRepository: IntegrationRepository,
  ) {}

  /**
   * Get webhook secret for signature validation
   * Can come from integration-specific credentials or global config
   */
  private async getWebhookSecret(
    providerCode: string,
    integration?: Integration,
  ): Promise<string | null> {
    // Priority 1: Integration-specific credentials
    if (integration) {
      const credentials = integration.credentials<OpenDeliveryCredentials>();
      if (credentials.clientSecret) {
        return credentials.clientSecret;
      }
    }

    // Priority 2: Global config from Metadata
    return this.configService.getClientSecret(providerCode);
  }

  /**
   * Find integration by merchantId (external_id)
   */
  private async getIntegration(
    merchantId: string,
    companyIdHint?: string,
  ): Promise<Integration | null> {
    // Primary lookup: by merchantId (external_id) in Integration table
    const byExternalId = await this.integrationRepository.findByExternalId(
      merchantId,
      'opendelivery',
    );

    if (byExternalId) {
      return byExternalId;
    }

    // Secondary lookup: by company if hint provided
    if (companyIdHint) {
      const integrations =
        await this.integrationRepository.findByCompanyAndProvider(
          companyIdHint,
          'opendelivery',
        );

      if (integrations.length > 0) {
        // If multiple integrations, try to find one matching the merchantId
        const matching = integrations.find((i) => {
          const creds = i.credentials<OpenDeliveryCredentials>();
          return creds.merchantId === merchantId;
        });

        if (matching) return matching;

        // Otherwise return the first active one
        return integrations[0];
      }
    }

    return null;
  }

  /**
   * Validate and process incoming webhook
   */
  public async execute(
    body: unknown,
    rawBody?: Buffer,
    headers?: Record<string, string>,
  ): Promise<WebhookResult> {
    const event = this.parseBody(body);
    const companyIdHint = (body as Record<string, unknown>)?.company as string;

    // Extract headers (case-insensitive)
    const signature =
      headers?.['x-app-signature'] || headers?.['X-App-Signature'];
    const merchantIdHeader =
      headers?.['x-app-merchantid'] || headers?.['X-App-MerchantId'];

    if (!event) {
      return {
        status: HttpStatus.BAD_REQUEST,
        error: 'Missing eventId, eventType, or orderId in body',
        event: body as IOpenDeliveryEvent,
        companyId: '',
      };
    }

    this.logger.log(
      `Received ${event.eventType} event for order ${event.orderId}`,
    );

    let integration: Integration | null = null;

    if (headers?.['x-integration-id']) {
      integration = await this.integrationRepository.findById(
        headers['x-integration-id'],
      );
    }

    const merchantId = integration?.get('externalId') || merchantIdHeader;

    if (!merchantId) {
      return {
        status: HttpStatus.BAD_REQUEST,
        error: 'Could not determine merchantId',
        event,
        companyId: companyIdHint || '',
      };
    }

    if (!integration)
      integration = await this.getIntegration(merchantId, companyIdHint);

    if (!integration) {
      this.logger.warn(`Merchant ID ${merchantId} not found in integrations`);
      return {
        status: HttpStatus.NOT_FOUND,
        error: 'Merchant ID not found',
        event,
        companyId: companyIdHint || '',
      };
    }

    // Get provider code from integration credentials
    const credentials = integration.credentials<OpenDeliveryCredentials>();
    const providerCode = credentials.code || 'opendelivery';
    const providerConfig = getProviderConfig(providerCode);

    if (providerConfig.requiresWebhookSignature) {
      const isValid = await this.validateSignature(
        rawBody,
        signature,
        providerCode,
        integration,
      );

      if (!isValid.valid) {
        this.logger.warn(`Invalid webhook signature: ${isValid.error}`);
        return {
          status: HttpStatus.UNAUTHORIZED,
          error: isValid.error,
          event,
          companyId: integration.get('companyId').toString(),
          integrationId: integration.id.toString(),
        };
      }
    }

    this.logger.log(
      `Webhook validated for integration ${integration.id.toString()}`,
    );

    event.merchantId = merchantId;

    return {
      event,
      companyId: integration.get('companyId').toString(),
      integrationId: integration.id.toString(),
    };
  }

  /**
   * Parse and validate webhook body
   */
  private parseBody(body: unknown): IOpenDeliveryEvent | null {
    const parsed = body as IOpenDeliveryEvent;

    if (parsed.eventId && parsed.eventType && parsed.orderId) {
      return parsed;
    }

    return null;
  }

  /**
   * Validate webhook signature
   * OpenDelivery uses SHA256(body, clientSecret) -> Base64 or Hex depending on provider
   */
  private async validateSignature(
    payload?: Buffer,
    signature?: string,
    providerCode: string = 'opendelivery',
    integration?: Integration,
  ): Promise<{ valid: boolean; error?: string }> {
    try {
      if (!signature) {
        throw new Error('Missing X-App-Signature header');
      }

      if (!payload) {
        throw new Error('Missing raw body');
      }

      const secret = await this.getWebhookSecret(providerCode, integration);

      if (!secret) {
        throw new Error('Client secret not configured');
      }

      // Get provider config for signature format
      const providerConfig = getProviderConfig(providerCode);
      const signatureFormat = providerConfig.signatureFormat || 'base64';

      // Calculate expected signature: HMAC-SHA256 -> Base64 or Hex
      const hmac = crypto.createHmac('sha256', secret);
      hmac.update(payload);
      const calculatedSignature =
        signatureFormat === 'hex' ? hmac.digest('hex') : hmac.digest('base64');

      const calculatedBuffer = Buffer.from(calculatedSignature, 'utf8');
      const receivedBuffer = Buffer.from(signature, 'utf8');

      if (calculatedBuffer.length !== receivedBuffer.length) {
        return { valid: false, error: 'Invalid signature' };
      }

      const valid = crypto.timingSafeEqual(calculatedBuffer, receivedBuffer);

      return { valid, error: valid ? undefined : 'Invalid signature' };
    } catch (error: unknown) {
      const errorMessage =
        error instanceof Error ? error.message : 'Unknown error';
      this.logger.error(`Error validating signature: ${errorMessage}`);

      return { valid: false, error: errorMessage };
    }
  }
}
