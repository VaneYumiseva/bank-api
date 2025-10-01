import {
  CanActivate,
  ExecutionContext,
  ForbiddenException,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { META_ROLES } from 'src/users/decorators/rol-protected.decorator';

@Injectable()
export class UserRoleGuard implements CanActivate {
  constructor(private readonly reflector: Reflector) {}

  canActivate(context: ExecutionContext): boolean {
    const requiredRoles = this.reflector.getAllAndOverride<string[]>(
      META_ROLES,
      [context.getHandler(), context.getClass()],
    );

    // si no se definieron roles, solo requiere JWT
    if (!requiredRoles || requiredRoles.length === 0) return true;

    const req = context.switchToHttp().getRequest();
    const user = req.user as { id: string; roles?: string[] };

    if (!user) throw new UnauthorizedException('User not found');

    const roles = user.roles ?? [];
    const pass = requiredRoles.some((r) => roles.includes(r));
    if (!pass) throw new ForbiddenException('User not authorized');

    return true;
  }
}
