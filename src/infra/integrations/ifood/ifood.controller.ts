import { Public } from '@/infra/auth/public';
import {
  Controller,
  Post,
  Headers,
  Req,
  Res,
  RawBodyRequest,
} from '@nestjs/common';
import { Request, Response } from 'express';

import { IFoodProccessEvent, IFoodWebhookService } from './services';

@Controller('/ifood/webhook')
@Public()
export class IFoodController {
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

    const data = await this.createEvent.execute(event);

    res.status(data.status).send({ error: data.error });
  }
}
