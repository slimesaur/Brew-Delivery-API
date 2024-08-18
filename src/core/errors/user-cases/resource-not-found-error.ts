import { AppError } from '../app-error';

export class ResourceNotFoundError extends AppError {
  constructor(resource: string, value: string) {
    super({
      message: 'Resource not found',
      http_code: 404,
      details: { resource, value },
    });
  }
}
