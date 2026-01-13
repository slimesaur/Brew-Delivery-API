import { ninetyNineConfig } from './99.config';
import { keetaConfig } from './keeta.config';
import { opendeliveryConfig } from './opendelivery.config';
import { OpenDeliveryProviderConfig } from './types';

export * from './types';
export { opendeliveryConfig } from './opendelivery.config';
export { keetaConfig } from './keeta.config';
export { ninetyNineConfig } from './99.config';
export {
  OpenDeliveryConfigService,
  ResolvedAuthCredentials,
} from './config.service';

/**
 * Map of all registered Open Delivery provider configurations
 */
export const PROVIDER_CONFIGS: Record<string, OpenDeliveryProviderConfig> = {
  opendelivery: opendeliveryConfig,
  keeta: keetaConfig,
  '99': ninetyNineConfig,
};

/**
 * Get provider configuration by code
 * Falls back to default config if provider not found
 */
export function getProviderConfig(code: string): OpenDeliveryProviderConfig {
  return PROVIDER_CONFIGS[code] || PROVIDER_CONFIGS['opendelivery'];
}

/**
 * Get metadata code for storing global config
 * Format: opendelivery-config-{providerCode}
 */
export function getGlobalConfigCode(providerCode: string): string {
  return `opendelivery-config-${providerCode}`;
}
