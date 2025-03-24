import { Public } from '@/infra/auth/public';
import {
  Controller,
  Post,
  Headers,
  Req,
  Res,
  RawBodyRequest,
  Logger,
} from '@nestjs/common';
import { Request, Response } from 'express';

import { IFoodProccessEvent, IFoodWebhookService } from './services';

@Controller('/ifood/webhook')
@Public()
export class IFoodController {
  private readonly logger = new Logger(IFoodController.name);
  constructor(
    private validator: IFoodWebhookService,
    private createEvent: IFoodProccessEvent,
  ) {}

  @Post()
  async handle(
    @Headers('X-IFood-Signature') signature: string,
    @Req() req: RawBodyRequest<Request>,
    @Res() res: Response,
  ) {
    const { rawBody, body } = req;

    const { status, error, event } = await this.validator.execute(
      body,
      rawBody,
      signature,
    );

    if (status) {
      res.status(status).send({ error });
      return;
    }

    this.logger.log('Event received');
    console.log(event);

    const data = await this.createEvent.execute(event);

    res.status(data.status).send({ error: data.error });
  }
}
