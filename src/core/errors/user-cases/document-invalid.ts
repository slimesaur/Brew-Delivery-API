import { AppError } from '../app-error';

export class DocumentInvalid extends AppError {
  constructor(document: string) {
    super({
      message: `Document is invalid`,
      details: {
        document,
      },
    });
  }
}
