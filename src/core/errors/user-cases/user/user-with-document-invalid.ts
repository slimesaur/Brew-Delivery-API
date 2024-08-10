import { AppError } from '../../app-error';

export class UserWithDocumentInvalid extends AppError {
  constructor(document: string) {
    super({
      message: `User with document "${document}" is invalid.`,
    });
  }
}
