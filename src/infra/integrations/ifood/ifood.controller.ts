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

import { IfoodWebhookService } from './services/ifood-webhook.service';

@Controller('/ifood/webhook')
@Public()
export class IfoodController {
  constructor(private service: IfoodWebhookService) {}

  @Post()
  async handle(
    @Headers('X-IFood-Signature') signature: string,
    @Req() req: RawBodyRequest<Request>,
    @Res() res: Response,
  ) {
    const { rawBody, body } = req;

    const { status, error } = await this.service.execute(
      body,
      rawBody,
      signature,
    );

    res.status(status).send({ error });
  }
}
