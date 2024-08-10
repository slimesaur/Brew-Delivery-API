import { AppError } from '../../app-error';

export class UserAlreadyExistsError extends AppError {
  constructor(identifier: string) {
    super({
      message: `User "${identifier}" already exists.`,
    });
  }
}
