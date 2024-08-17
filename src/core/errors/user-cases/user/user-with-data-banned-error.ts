import { AppError } from '../../app-error';

export class UserWithDataBannedError extends AppError {
  constructor() {
    super({
      message: 'User with data is banned.',
    });
  }
}
