import { UserPayload } from '@/infra/auth/jwt.helper';
import { ExecutionContext, createParamDecorator } from '@nestjs/common';

export { UserPayload };

export const CurrentUser = createParamDecorator(
  (_: never, context: ExecutionContext) => {
    let request;

    if (context.getType() === 'http') {
      request = context.switchToHttp().getRequest();
    } else if (context.getType() === 'ws') {
      request = context.switchToWs().getClient().handshake;
    }

    return request?.user as UserPayload;
  },
);
