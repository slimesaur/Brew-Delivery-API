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

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const isPublic = this.reflector.getAllAndOverride<boolean>(IS_PUBLIC_KEY, [
      context.getHandler(),
      context.getClass(),
    ]);

    if (isPublic) {
      try {
        await super.canActivate(context);
      } catch {
        return true;
      }

      return true;
    }

    const requiredRoles = this.reflector.getAllAndOverride<RolesProps[]>(
      ROLES_KEY,
      [context.getHandler(), context.getClass()],
    );

    await super.canActivate(context);

    if (requiredRoles) {
      const { user } = context.switchToHttp().getRequest();

      if (requiredRoles.some((role) => user.roles?.includes(role))) {
        return true;
      } else {
        return false;
      }
    }

    return true;
  }
}
