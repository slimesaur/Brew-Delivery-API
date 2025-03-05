import { AppError } from '../app-error';

export class StoreClosedError extends AppError {
  constructor() {
    super({
      message: 'Loja fechada no momento! Tente novamente mais tarde',
      http_code: 400,
    });
  }
}
