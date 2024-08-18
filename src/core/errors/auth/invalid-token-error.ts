import { AppError } from '../app-error';

export class InvalidTokenError extends AppError {
  constructor() {
    super({ message: 'Invalid token', http_code: 401 });
  }
}
