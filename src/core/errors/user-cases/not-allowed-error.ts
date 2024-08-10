import { AppError } from '@/core/errors/app-error';

export class NotAllowedError extends AppError {
  constructor() {
    super({ message: 'Not allowed' });
  }
}
