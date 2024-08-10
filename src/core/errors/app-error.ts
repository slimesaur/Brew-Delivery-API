export abstract class AppError extends Error {
  public name: string;
  public message: string;
  public http_code: number = 400;

  constructor({
    message,
    http_code = 400,
  }: {
    message: string;
    http_code?: number;
  }) {
    super(message);
    this.name = this.constructor.name;
    this.message = message;
    this.http_code = http_code;
  }
}
