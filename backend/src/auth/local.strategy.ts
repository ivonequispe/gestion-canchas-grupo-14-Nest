import { Inject, Injectable, UnauthorizedException } from '@nestjs/common';
import { PassportStrategy } from '@nestjs/passport';
import { Strategy } from 'passport-local';
import { AuthService } from './auth.service';

@Injectable()
export class LocalStrategy extends PassportStrategy(Strategy) {
  constructor(@Inject(AuthService) private readonly authService: AuthService) {
    super({ usernameField: 'correo', passwordField: 'password' });
  }

  async validate(correo: string, password: string) {
    if (typeof correo !== 'string' || !correo.trim() || typeof password !== 'string' || !password) {
      throw new UnauthorizedException('Credenciales incorrectas');
    }
    const user = await this.authService.validateUser(correo, password);
    if (!user) throw new UnauthorizedException('Credenciales incorrectas');
    return user;
  }
}
