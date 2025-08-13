import { AppError } from '@/core/errors/app-error';

export class BlingIntegrationError extends AppError {
  constructor(message: string, httpCode: number = 500) {
    super({
      message,
      http_code: httpCode,
    });
  }
}

export class BlingAuthenticationError extends AppError {
  constructor(accountType: string = 'default') {
    super({
      message: `Bling ${accountType} account not authenticated`,
      http_code: 401,
    });
  }
}

export class BlingConfigurationError extends AppError {
  constructor(message: string = 'Bling configuration not found') {
    super({
      message,
      http_code: 404,
    });
  }
}

export class BlingApiError extends AppError {
  constructor(message: string, statusCode: number = 500) {
    super({
      message: `Bling API error: ${message}`,
      http_code: statusCode,
    });
  }
}
