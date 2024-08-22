import { Injectable } from '@nestjs/common';
import { PassportStrategy } from '@nestjs/passport';
import { ExtractJwt, Strategy } from 'passport-jwt';

import { EnvService } from '../env/env.service';
import { JwtHelper, UserPayload } from './jwt.helper';

@Injectable()
export class JwtStrategy extends PassportStrategy(Strategy) {
  constructor(
    config: EnvService,
    private readonly jwtHelper: JwtHelper,
  ) {
    const publicKey = config.get('JWT_ACCESS_PUBLIC_KEY');

    super({
      jwtFromRequest: ExtractJwt.fromAuthHeaderAsBearerToken(),
      secretOrKey: Buffer.from(publicKey, 'base64'),
      algorithms: ['RS256'],
    });
  }

  async validate(payload: UserPayload) {
    const response = this.jwtHelper.validate(payload);

    if (response.isLeft()) {
      throw response.value;
    }

    return response.value;
  }
}
