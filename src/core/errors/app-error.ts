export abstract class AppError<T = any> extends Error {
  public name: string;
  public message: string;
  public http_code: number = 400;
  public _details: any;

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
    this._details = details;
  }

  get details(): T {
    return this._details as T;
  }
}
