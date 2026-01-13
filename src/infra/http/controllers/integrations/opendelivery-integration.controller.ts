import { AppError } from '@/core/errors/app-error';
import { OrderChannelIntegration } from '@/domain/application/integrations';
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

@Controller([
  '/integrations/op/v1/newEvent',
  '/integrations/op/:integrationId/v1/newEvent',
])
@Public()
export class OpenDeliveryIntegrationController {
  private readonly logger = new Logger(OpenDeliveryIntegrationController.name);

  constructor(private readonly integrationsService: OrderChannelIntegration) {}

  @Post()
  async handle(
    @Headers() headers: Record<string, string>,
    @Query() queryParams: Record<string, string>,
    @Body() body: any,
    @Req() req: RawBodyRequest<Request>,
    @Res() res: Response,
    @Param('integrationId') integrationId?: string,
  ) {
    try {
      this.logger.log(`Received webhook from opendelivery`);
      this.logger.log(`Webhook headers: ${JSON.stringify(headers)}`);
      this.logger.log(`Webhook query: ${JSON.stringify(queryParams)}`);
      this.logger.log(`Webhook body: ${JSON.stringify(body)}`);
      if (integrationId) headers['x-integration-id'] = integrationId;

      const result = await this.integrationsService.webhook(
        'OPENDELIVERY',
        headers,
        queryParams,
        body,
        req.rawBody,
      );

      if (result.isLeft()) {
        this.logger.error(
          `Error processing webhook opendelivery: ${result.value.message}`,
        );
        this.logger.error(result.value);
        return res.status(HttpStatus.BAD_REQUEST).json({
          success: false,
          message: result.value.message,
        });
      }

      const { code, data, redirect } = result.value;

      if (redirect) {
        return res.redirect(HttpStatus.FOUND, redirect);
      }

      return res.status(code).json(data);
    } catch (error) {
      this.logger.error(
        `Error processing webhook opendelivery: ${String(error)}`,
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
