import { AppError } from '../app-error';

export class TokenExpiredError extends AppError {
  constructor() {
    super({ message: 'Token expired', http_code: 401 });
  }
}
