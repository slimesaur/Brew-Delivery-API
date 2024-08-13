import { AppError } from '../app-error';

export class AlreadyExistsError extends AppError {
  constructor(model: string, identifier: string) {
    super({
      message: `${model} "${identifier}" already exists.`,
    });
  }
}
