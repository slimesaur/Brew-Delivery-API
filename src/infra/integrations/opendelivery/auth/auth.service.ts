import { Injectable, Logger } from '@nestjs/common';

import { OpenDeliveryConfigService } from '../configs';
import { KeetaAuth } from './implementations/keeta.auth';
import { OpenDeliveryAuth } from './implementations/opendelivery.auth';
import {
  IOpenDeliveryAuth,
  OpenDeliveryAuthCredentials,
  OpenDeliveryTokenResult,
} from './implementations/types';

/**
 * OpenDelivery Authentication Service
 *
 * Facade that delegates to provider-specific auth implementations:
 * - Keeta: Global token (software-level credentials)
 * - OpenDelivery: Per-company token (multi-tenant credentials)
 */
@Injectable()
export class OpenDeliveryAuthService {
  private readonly logger = new Logger(OpenDeliveryAuthService.name);
  private readonly implementations: Map<string, IOpenDeliveryAuth>;

  constructor(
    private keetaAuth: KeetaAuth,
    private openDeliveryAuth: OpenDeliveryAuth,
    private configService: OpenDeliveryConfigService,
  ) {
    this.implementations = new Map<string, IOpenDeliveryAuth>([
      ['keeta', this.keetaAuth],
      ['opendelivery', this.openDeliveryAuth],
    ]);
  }

  /**
   * Get the auth implementation for a provider code
   */
  private getImplementation(code: string): IOpenDeliveryAuth {
    const impl = this.implementations.get(code);
    if (!impl) {
      this.logger.warn(
        `No auth implementation for ${code}, using opendelivery`,
      );
      return this.openDeliveryAuth;
    }
    return impl;
  }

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
    const impl = this.getImplementation(code);
    return impl.execute(credentials, token, expiresAt, force);
  }

  /**
   * Get client secret for signature generation
   */
  async getClientSecret(
    code: string,
    credentials?: OpenDeliveryAuthCredentials,
  ): Promise<string> {
    const impl = this.getImplementation(code);
    return impl.getClientSecret(credentials);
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
