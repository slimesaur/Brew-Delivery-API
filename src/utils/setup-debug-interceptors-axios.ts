import { Logger } from '@nestjs/common';
import axios, { AxiosInstance } from 'axios';

export function setupDebugInterceptors(
  api: AxiosInstance,
  nodeEnv: string,
  context: string,
  logger: Logger,
): void {
  if (nodeEnv !== 'development') {
    return;
  }

  api.interceptors.request.use((config) => {
    logger.debug(`[REQUEST][${context}] ${JSON.stringify(config)}`);
    return config;
  });

  api.interceptors.response.use(
    (response) => {
      logger.debug(
        `[RESPONSE][${context}] ${JSON.stringify({ url: response.config.url, status: response.status, data: response.data })}`,
      );
      return response;
    },
    (error) => {
      if (axios.isAxiosError(error)) {
        logger.debug(
          `[RESPONSE][${context}] ${JSON.stringify({ url: error.config?.url, status: error.response?.status, data: error.response?.data })}`,
        );
      }
      return Promise.reject(error);
    },
  );
}
