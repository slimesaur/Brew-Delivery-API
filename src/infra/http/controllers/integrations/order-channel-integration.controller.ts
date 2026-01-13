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

@Controller('/integrations/:provider/order')
@Public()
export class OrderChannelIntegrationController {
  private readonly logger = new Logger(OrderChannelIntegrationController.name);

  constructor(private readonly integrationsService: OrderChannelIntegration) {}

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
      this.logger.log(`Received webhook from ${provider}`);
      this.logger.log(`Webhook headers: ${JSON.stringify(headers)}`);
      this.logger.log(`Webhook query: ${JSON.stringify(queryParams)}`);
      this.logger.log(`Webhook body: ${JSON.stringify(body)}`);

      const result = await this.integrationsService.webhook(
        provider,
        headers,
        queryParams,
        body,
        req.rawBody,
      );

      if (result.isLeft()) {
        this.logger.error(
          `Error processing webhook ${provider}: ${result.value.message}`,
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
