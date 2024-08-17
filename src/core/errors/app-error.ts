export abstract class AppError extends Error {
  public name: string;
  public message: string;
  public http_code: number = 400;
  public details: any;

  constructor({
    message,
    http_code = 400,
    details = null,
  }: {
    message: string;
    http_code?: number;
    details?: any;
  }) {
    super(message);
    this.name = this.constructor.name;
    this.message = message;
    this.http_code = http_code;
    this.details = details;
  }
}
