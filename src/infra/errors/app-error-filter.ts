import { AppError } from '@/core/errors/app-error';
import { ExceptionFilter, Catch, ArgumentsHost, Logger } from '@nestjs/common';
import { Request, Response } from 'express';

@Catch(AppError)
export class AppErrorFilter implements ExceptionFilter {
  private readonly logger = new Logger(AppErrorFilter.name);

  catch(exception: AppError, host: ArgumentsHost) {
    const ctx = host.switchToHttp();
    const response = ctx.getResponse<Response>();
    const request = ctx.getRequest<Request>();
    const status = exception.http_code;
    const message = exception.message;

    this.logger.error(exception);

    response.status(status).json({
      statusCode: status,
      path: request.url,
      message,
      error: {
        name: exception.name,
        details: exception.details,
      },
    });
  }
}
