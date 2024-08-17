import { AppError } from '../app-error';

export class EmailBadFormattedError extends AppError {
  constructor(email: string) {
    super({
      message: 'Email bad formatted',
      details: {
        email,
      },
    });
  }
}
