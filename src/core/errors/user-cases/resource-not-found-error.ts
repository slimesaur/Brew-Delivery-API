import { AppError } from '../app-error';

export class ResourceNotFoundError extends AppError {
  constructor() {
    super({ message: 'Resource not found', http_code: 404 });
  }
}
