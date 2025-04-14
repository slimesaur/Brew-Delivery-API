import { Public } from '@/infra/auth/public';
import { Controller, Query, Redirect, All } from '@nestjs/common';

import { BlingOauthCallbackService } from './services';

@Controller('/bling/oauth/callback')
@Public()
export class BlingController {
  constructor(private oauth: BlingOauthCallbackService) {}

  @All()
  @Redirect()
  async handle(@Query('state') state: string, @Query('code') code: string) {
    const redirect = await this.oauth.execute(state, code);

    return { url: redirect };
  }
}
