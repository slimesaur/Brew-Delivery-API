import { AppError } from '@/core/errors/app-error';
import { AuthIntegration } from '@/domain/application/integrations';
import { Public } from '@/infra/auth/public';
import {
  Controller,
  Get,
  Param,
  Query,
  Res,
  HttpStatus,
  Logger,
} from '@nestjs/common';
import { Response } from 'express';

@Controller('/integrations/:provider/auth')
@Public()
export class AuthIntegrationsController {
  private readonly logger = new Logger(AuthIntegrationsController.name);

  constructor(private readonly integrationsService: AuthIntegration) {}

  @Get()
  async handle(
    @Param('provider') provider: string,
    @Query() queryParams: Record<string, string>,
    @Res() res: Response,
  ) {
    try {
      this.logger.debug(`OAuth callback received | Provider: ${provider}`);
      this.logger.debug(`Query: ${JSON.stringify(queryParams)}`);

      const { redirect } = await this.integrationsService.callback({
        provider,
        queryParams,
      });

      if (redirect) {
        return res.redirect(HttpStatus.FOUND, redirect);
      }

      return res.status(201).json(null);
    } catch (error) {
      this.logger.error(`OAuth error | Provider: ${provider}`, error);

      if (error instanceof AppError) {
        return res.status(error.http_code).json({
          success: false,
          message: error.message,
        });
      }

      return res.status(HttpStatus.INTERNAL_SERVER_ERROR).json({
        success: false,
        message: 'OAuth processing error',
      });
    }
  }
}
