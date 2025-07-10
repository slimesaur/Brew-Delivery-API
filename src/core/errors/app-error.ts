export abstract class AppError<T = any> extends Error {
  public name: string;
  public message: string;
  public http_code: number = 400;
  private _details: any;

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

  public get details(): T {
    return this._details as T;
  }

  toJSON() {
    return {
      name: this.name,
      message: this.message,
      details: this.details,
    };
  }
}
