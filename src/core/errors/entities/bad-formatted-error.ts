import { AppError } from '../app-error';

export class BadFormattedError extends AppError {
  constructor(value: unknown, sample: unknown) {
    super({
      message: 'Email bad formatted',
      details: {
        received: value,
        sample,
      },
    });
  }
}
