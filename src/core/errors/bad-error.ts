import { AppError } from './app-error';

export class BadError extends AppError {
  constructor(message: string, datails?: unknown) {
    super({
      message: message,
      details: datails,
    });
  }
}
