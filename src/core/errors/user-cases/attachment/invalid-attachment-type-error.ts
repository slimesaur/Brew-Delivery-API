import { AppError } from '../../app-error';

export class InvalidAttachmentTypeError extends AppError {
  constructor(type: string) {
    super({
      message: 'Invalid attachment type',
      details: {
        type,
      },
    });
  }
}
