import { ExecutionContext, Injectable } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { AuthGuard } from '@nestjs/passport';

import { IS_PUBLIC_KEY } from './public';
import { ROLES_KEY, RolesProps } from './roles';

@Injectable()
export class JwtAuthGuard extends AuthGuard('jwt') {
  constructor(private reflector: Reflector) {
    super();
  }

  private getWsRequest(context: ExecutionContext) {
    return context.switchToWs().getClient().handshake;
  }

  getRequest(context: ExecutionContext) {
    if (context.getType() === 'http') {
      return super.getRequest(context);
    }

    if (context.getType() === 'ws') {
      return this.getWsRequest(context);
    }
  }

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const isPublic = this.reflector.getAllAndOverride<boolean>(IS_PUBLIC_KEY, [
      context.getHandler(),
      context.getClass(),
    ]);

    if (isPublic) {
      try {
        await super.canActivate(context);
      } catch {
        // return true;
      }

      return true;
    }

    const requiredRoles = this.reflector.getAllAndOverride<RolesProps[]>(
      ROLES_KEY,
      [context.getHandler(), context.getClass()],
    );

    const isAuthenticated = await super.canActivate(context);

    if (!isAuthenticated) {
      this.disconnectClient(context);

      return false;
    }

    if (requiredRoles) {
      const user = this.getUser(context);

      if (requiredRoles.some((role) => user.roles?.includes(role))) {
        return true;
      } else {
        this.disconnectClient(context);

        return false;
      }
    }

    return true;
  }

  private disconnectClient(context: ExecutionContext) {
    if (context.getType() === 'ws') {
      context.switchToWs().getClient().disconnect();
    }
  }

  private getUser(context: ExecutionContext) {
    if (context.getType() === 'http') {
      return context.switchToHttp().getRequest().user;
    } else if (context.getType() === 'ws') {
      return context.switchToWs().getClient().handshake.user;
    }
  }
}
