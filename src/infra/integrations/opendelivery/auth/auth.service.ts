import { Injectable, Logger } from '@nestjs/common';

import { OpenDeliveryConfigService } from '../configs';
import { OpenDeliveryAuth } from './implementations/opendelivery.auth';
import {
  OpenDeliveryAuthCredentials,
  OpenDeliveryTokenResult,
} from './implementations/types';

/**
 * OpenDelivery Authentication Service
 *
 * Centralized facade for all OpenDelivery authentication.
 * Uses a single implementation (OpenDeliveryAuth) that handles:
 * - Global tokens (keeta): Single token for all merchants
 * - Merchant tokens (99, opendelivery): Token per company/merchant
 */
@Injectable()
export class OpenDeliveryAuthService {
  private readonly logger = new Logger(OpenDeliveryAuthService.name);

  constructor(
    private openDeliveryAuth: OpenDeliveryAuth,
    private configService: OpenDeliveryConfigService,
  ) {}

  /**
   * Execute authentication flow
   */
  async execute(
    code: string,
    credentials: OpenDeliveryAuthCredentials,
    token?: string,
    expiresAt?: Date,
    force = false,
  ): Promise<OpenDeliveryTokenResult> {
    return this.openDeliveryAuth.execute(
      { ...credentials, code },
      token,
      expiresAt,
      force,
    );
  }

  /**
   * Get client secret for signature generation
   */
  async getClientSecret(
    code: string,
    credentials?: OpenDeliveryAuthCredentials,
  ): Promise<string> {
    return this.openDeliveryAuth.getClientSecret({ ...credentials, code });
  }

  /**
   * Force token refresh
   */
  async forceToken(
    code: string,
    credentials: OpenDeliveryAuthCredentials,
  ): Promise<boolean> {
    const result = await this.execute(
      code,
      credentials,
      undefined,
      undefined,
      true,
    );
    return Boolean(result.token);
  }

  /**
   * Check if a provider is configured
   */
  async isConfigured(code: string): Promise<boolean> {
    return this.configService.isConfigured(code);
  }
}

// Re-export types for convenience
export {
  IOpenDeliveryAuth,
  OpenDeliveryAuthCredentials,
  OpenDeliveryTokenResult,
} from './implementations/types';
