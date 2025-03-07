import { Public } from '@/infra/auth/public';
import { Controller, Post, Body } from '@nestjs/common';

import { FoodyDeliveryService } from './foody.service';

@Controller('/foody-delivery/webhook')
@Public()
export class FoodyController {
  constructor(private service: FoodyDeliveryService) {}

  @Post()
  async handle(@Body() body: unknown) {
    const result = await this.service.webhook(body);

    if (result.isLeft()) throw result.value;
  }
}
