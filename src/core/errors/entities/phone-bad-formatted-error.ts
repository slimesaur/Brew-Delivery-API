import { AppError } from '../app-error';

export class PhoneBadFormattedError extends AppError {
  constructor(phone: string) {
    super({
      message: 'Phone bad formatted',
      details: {
        phone,
      },
    });
  }
}
