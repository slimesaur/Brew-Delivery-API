import { Request, Response } from 'express';
import { ExceptionFilter, Catch, ArgumentsHost } from '@nestjs/common';

import { AppError } from '@/core/errors/app-error';

@Catch(AppError)
export class AppErrorFilter implements ExceptionFilter {
  catch(exception: AppError, host: ArgumentsHost) {
    const ctx = host.switchToHttp();
    const response = ctx.getResponse<Response>();
    const request = ctx.getRequest<Request>();
    const status = exception.http_code;
    const message = exception.message;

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
