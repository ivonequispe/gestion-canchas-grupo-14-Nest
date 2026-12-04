import { Inject, Injectable, UnauthorizedException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { PassportStrategy } from '@nestjs/passport';
import { InjectRepository } from '@nestjs/typeorm';
import { ExtractJwt, Strategy } from 'passport-jwt';
import { Repository } from 'typeorm';
import { obtenerJwtSecret } from './jwt-secret.util';
import { User, UserEstado, UserRole } from './user.entity';

interface JwtPayload {
  sub: string;
  correo: string;
  rol: UserRole;
}

@Injectable()
export class JwtStrategy extends PassportStrategy(Strategy) {
  constructor(
    @Inject(ConfigService) configService: ConfigService,
    @InjectRepository(User) private readonly usersRepo: Repository<User>,
  ) {
    super({
      jwtFromRequest: ExtractJwt.fromAuthHeaderAsBearerToken(),
      ignoreExpiration: false,
      secretOrKey: obtenerJwtSecret(configService),
    });
  }

  async validate(payload: JwtPayload) {
    const usuario = await this.usersRepo.findOne({ where: { id: payload.sub } });
    if (!usuario) {
      throw new UnauthorizedException('Sesión inválida.');
    }
    // Un usuario bloqueado pierde el acceso de inmediato aunque tenga token.
    if (usuario.estado !== UserEstado.ACTIVO) {
      throw new UnauthorizedException(
        'Tu cuenta se encuentra bloqueada. Contacta al administrador.',
      );
    }
    return { id: usuario.id, correo: usuario.correo, rol: usuario.rol };
  }
}
