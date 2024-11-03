import { AppError } from '../app-error';

export class InvalidLineError extends AppError {
  constructor(line: string, error?: unknown) {
    super({
      message: 'Invalid line',
      details: {
        line,
        error,
      },
    });
  }
}
