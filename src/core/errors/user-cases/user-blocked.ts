import { AppError } from '../app-error';

export class UserBlockedError extends AppError {
  constructor() {
    super({
      message: 'Usuário bloqueado!',
      http_code: 400,
    });
  }
}
