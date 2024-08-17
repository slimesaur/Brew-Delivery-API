import { AppError } from '../app-error';

// error with user without permission with 403 status code
export class UserWithoutPermissionError extends AppError {
  constructor() {
    super({ message: 'User without permission', http_code: 403 });
  }
}
