import { AppError } from '../app-error';
import { InvalidLineError } from './invalid-line-error';

export class CsvImportError extends AppError<{
  errors: InvalidLineError[];
  totalErrors: number;
}> {
  constructor(errors: InvalidLineError[]) {
    super({
      message: 'CSV import failed with errors',
      http_code: 400,
      details: {
        errors,
        totalErrors: errors.length,
      },
    });
  }
}
