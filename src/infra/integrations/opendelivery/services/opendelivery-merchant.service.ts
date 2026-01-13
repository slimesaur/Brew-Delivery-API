import { IntegrationResponse } from '@/domain/application/integrations';
import { IntegrationRepository } from '@/domain/application/repositories';
import { EnvService } from '@/infra/env/env.service';
import { Injectable, Logger } from '@nestjs/common';

import {
  OpenDeliveryService,
  OpenDeliveryCredentials,
} from '../auth/api.service';
import { getProviderConfig } from '../configs';
import { Routes } from '../dtos';

@Injectable()
export class OpenDeliveryMerchantService {
  private readonly logger = new Logger(OpenDeliveryMerchantService.name);

  constructor(
    private openDeliveryService: OpenDeliveryService,
    private integrationRepository: IntegrationRepository,
    private envService: EnvService,
  ) {}

  async action(
    integrationId: string,
    action: string,
    params?: Record<string, any>,
  ): Promise<IntegrationResponse> {
    try {
      switch (action) {
        case 'merchant-onboarding':
          return await this.merchantOnboarding(integrationId);
        case 'merchant-status':
          return await this.getMerchantStatus(
            integrationId,
            params?.merchantId,
          );
        case 'merchant-update':
          return await this.merchantUpdate(
            integrationId,
            params?.merchantId,
            params,
          );
        default:
          return { success: false, error: `Unsupported action: ${action}` };
      }
    } catch (error) {
      this.logger.error(`Error processing action ${action}:`, error);
      this.openDeliveryService.tryError(action, error);
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Unknown error',
      };
    }
  }

  /**
   * PUT /v1/merchantOnboarding?merchantId={id}
   * Registra/atualiza informações do endpoint do merchant
   */
  private async merchantOnboarding(
    integrationId: string,
  ): Promise<IntegrationResponse> {
    const integration =
      await this.integrationRepository.findById(integrationId);

    if (!integration) {
      return { success: false, error: 'Integration not found' };
    }

    const api = await this.openDeliveryService.getApi({ integrationId });

    const credentials = integration.credentials<OpenDeliveryCredentials>();
    const providerCode = credentials.code || 'opendelivery';
    const providerConfig = getProviderConfig(providerCode);

    const onboardingMerchantId =
      providerConfig.onboardingMerchantIdType === 'number'
        ? Number(integration.get('externalId'))
        : integration.get('externalId');

    let baseUrl = this.envService.get('APP_API_URL');

    if (providerConfig.credentialLevel === 'merchant') {
      baseUrl += `/integrations/op/${integration.id.toString()}`;
    } else {
      baseUrl += `/integrations/op`;
    }

    const body: Record<string, unknown> = {
      getMerchantURL: {
        baseURL: `${baseUrl}/v1/merchant`,
        apiKey: integrationId,
      },
      ordersWebhookURL: `${baseUrl}/v1/newEvent`,
    };

    if (providerConfig.onboardingMerchantIdInBody !== false) {
      body[providerConfig.onboardingMerchantIdField] = onboardingMerchantId;
    }

    const response = await api.put(Routes.MERCHANT_ONBOARDING, body, {
      params: { merchantId: integration.get('externalId') },
    });

    return { success: true, data: response.data };
  }

  /**
   * GET /v1/merchant/{merchantId}/status (OpenDelivery padrão)
   * GET /v1/merchant/merchantStatus?merchantId={id} (99)
   * Obtém status do merchant
   */
  private async getMerchantStatus(
    integrationId: string,
    merchantId: string,
  ): Promise<IntegrationResponse> {
    if (!merchantId) {
      return { success: false, error: 'merchantId is required' };
    }

    const integration =
      await this.integrationRepository.findById(integrationId);
    if (!integration) {
      return { success: false, error: 'Integration not found' };
    }

    const credentials = integration.credentials<OpenDeliveryCredentials>();
    const providerCode = credentials.code || 'opendelivery';
    const providerConfig = getProviderConfig(providerCode);

    const api = await this.openDeliveryService.getApi({ integrationId });

    let path: string;
    let params: Record<string, string> | undefined;

    if (providerConfig.routes?.MERCHANT_STATUS) {
      path = providerConfig.routes.MERCHANT_STATUS;
      params = { merchantId };
    } else {
      path = this.openDeliveryService.getPath('MERCHANT_STATUS', {
        merchantId,
      });
    }

    const response = await api.get(path, { params });

    return { success: true, data: response.data };
  }

  /**
   * POST /v1/merchantUpdate (OpenDelivery padrão)
   * POST /v1/merchantUpdate/{merchantId} (Keeta)
   * Notifica atualização do merchant
   */
  private async merchantUpdate(
    integrationId: string,
    merchantId: string,
    params?: Record<string, any>,
  ): Promise<IntegrationResponse> {
    if (!merchantId) {
      return { success: false, error: 'merchantId is required' };
    }

    // Obtém o código do provider da integração para determinar a rota correta
    const integration =
      await this.integrationRepository.findById(integrationId);
    if (!integration) {
      return { success: false, error: 'Integration not found' };
    }

    const credentials = integration.credentials<OpenDeliveryCredentials>();
    const providerCode = credentials.code || 'opendelivery';
    const providerConfig = getProviderConfig(providerCode);

    const api = await this.openDeliveryService.getApi({ integrationId });

    // Remove merchantId do body pois já é usado na URL
    const body = { ...params };
    delete body.merchantId;

    // Usa rota customizada do provider ou a rota padrão
    const path = providerConfig.routes?.MERCHANT_UPDATE
      ? providerConfig.routes.MERCHANT_UPDATE.replace('$merchantId', merchantId)
      : Routes.MERCHANT_UPDATE;

    const response = await api.post(path, body);

    return { success: true, data: response.data };
  }
}
