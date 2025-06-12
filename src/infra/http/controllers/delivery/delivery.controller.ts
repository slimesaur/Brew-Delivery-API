import { AppError } from '@/core/errors/app-error';
import { DeliveryService } from '@/domain/application/delivery';
import { Public } from '@/infra/auth/public';
import {
  Controller,
  Param,
  Post,
  Query,
  Headers,
  Body,
  Res,
  HttpStatus,
  Logger,
  RawBodyRequest,
  Req,
} from '@nestjs/common';
import { Response } from 'express';

@Controller('/delivery/webhook/:company')
@Public()
export class DeliveryController {
  private readonly logger = new Logger(DeliveryController.name);

  constructor(private readonly deliveryService: DeliveryService) {}

  @Post()
  async handle(
    @Param('company') company: string,
    @Headers() headers: Record<string, string>,
    @Query() queryParams: Record<string, string>,
    @Body() body: any,
    @Req() req: RawBodyRequest<Request>,
    @Res() res: Response,
  ) {
    try {
      this.logger.debug(`Received webhook from delivery`);
      this.logger.debug(`Webhook headers: ${JSON.stringify(headers)}`);
      this.logger.debug(`Webhook query: ${JSON.stringify(queryParams)}`);

      if (!body) body = {};

      body['company'] = company;

      const result = await this.deliveryService.webhook(
        headers,
        queryParams,
        body,
        req.rawBody,
      );

      if (result.isLeft()) throw result.value;

      return res.status(HttpStatus.OK).json(null);
    } catch (error) {
      this.logger.error(`Error processing webhook delivery: ${String(error)}`);
      this.logger.error(error);

      if (error instanceof AppError) {
        return res.status(error.http_code).json({
          success: false,
          message: error.message,
        });
      }

      return res.status(HttpStatus.INTERNAL_SERVER_ERROR).json({
        success: false,
        message: 'Internal processing error',
      });
    }
  }
}
