import { AppError } from '../../app-error';

export class WrongCredentialsError extends AppError {
  constructor() {
    super({ message: `Credentials are not valid.` });
  }
}
