import { AppError } from '../../app-error';

export class NotPossibleSendCodeError extends AppError {
  constructor(provider: string) {
    super({
      message: `Not possible send code`,
      details: {
        provider,
      },
    });
  }
}
