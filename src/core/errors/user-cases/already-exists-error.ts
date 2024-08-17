import { AppError } from '../app-error';

export class AlreadyExistsError extends AppError {
  constructor(model: string, identifier: string) {
    super({
      message: `Data already exists.`,
      http_code: 409,
      details: {
        model,
        identifier,
      },
    });
  }
}
