import { AppError } from '../../app-error';

export class CompanyAlreadyExistsError extends AppError {
  constructor(identifier: string) {
    super({
      message: `Company "${identifier}" already exists.`,
    });
  }
}
