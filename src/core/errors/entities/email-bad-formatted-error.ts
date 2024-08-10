import { AppError } from '../app-error';

export class EmailBadFormattedError extends AppError {
  constructor(email: string) {
    super({
      message: `The email '${email}' is bad formatted.`,
    });
  }
}
