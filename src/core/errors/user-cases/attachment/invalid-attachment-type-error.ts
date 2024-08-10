import { AppError } from '../../app-error';

export class InvalidAttachmentTypeError extends AppError {
  constructor(type: string) {
    super({
      message: `File type "${type}" is not valid.`,
    });
  }
}
