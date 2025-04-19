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

@Controller('/integrations/:provider/delivery')
@Public()
export class DeliveryIntegrationController {
  private readonly logger = new Logger(DeliveryIntegrationController.name);

  constructor(private readonly deliveryService: DeliveryService) {}

  @Post()
  async handle(
    @Param('provider') provider: string,
    @Headers() headers: Record<string, string>,
    @Query() queryParams: Record<string, string>,
    @Body() body: any,
    @Req() req: RawBodyRequest<Request>,
    @Res() res: Response,
  ) {
    try {
      this.logger.debug(`Received webhook from ${provider}`);
      this.logger.debug(`Webhook headers: ${JSON.stringify(headers)}`);
      this.logger.debug(`Webhook query: ${JSON.stringify(queryParams)}`);

      const result = await this.deliveryService.webhook(
        headers,
        queryParams,
        body,
        req.rawBody,
      );

      if (result.isLeft()) throw result.value;

      return null;
    } catch (error) {
      this.logger.error(
        `Error processing webhook ${provider}: ${String(error)}`,
      );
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
