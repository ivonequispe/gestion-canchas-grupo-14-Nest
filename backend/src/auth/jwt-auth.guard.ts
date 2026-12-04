import {
  CanActivate,
  ExecutionContext,
  ForbiddenException,
  Inject,
  Injectable,
  SetMetadata,
} from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { AuthGuard } from '@nestjs/passport';
import { UserRole } from './user.entity';

export const ROLES_KEY = 'roles';

/** Declara los roles autorizados. Ej.: @Roles(UserRole.ADMINISTRADOR) */
export const Roles = (...roles: UserRole[]) => SetMetadata(ROLES_KEY, roles);

/** Exige un JWT válido (Bearer) en la cabecera Authorization. */
@Injectable()
export class JwtAuthGuard extends AuthGuard('jwt') {}

/** Compara el rol del JWT con los roles declarados con @Roles(). */
@Injectable()
export class RolesGuard implements CanActivate {
  constructor(@Inject(Reflector) private readonly reflector: Reflector) {}

  canActivate(context: ExecutionContext): boolean {
    const rolesRequeridos = this.reflector.getAllAndOverride<UserRole[]>(
      ROLES_KEY,
      [context.getHandler(), context.getClass()],
    );
    if (!rolesRequeridos || rolesRequeridos.length === 0) return true;

    const request = context
      .switchToHttp()
      .getRequest<{ user?: { rol?: UserRole } }>();

    if (!request.user?.rol) {
      throw new ForbiddenException('No se pudo identificar al usuario autenticado');
    }
    if (!rolesRequeridos.includes(request.user.rol)) {
      throw new ForbiddenException(
        'No tienes permisos para realizar esta acción con tu rol actual',
      );
    }
    return true;
  }
}
