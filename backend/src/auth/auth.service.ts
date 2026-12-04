import { Inject, Injectable, UnauthorizedException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { InjectRepository } from '@nestjs/typeorm';
import * as bcrypt from 'bcryptjs';
import { Repository } from 'typeorm';
import { User, UserEstado, UserRole } from './user.entity';

export interface UsuarioAutenticado {
  id: string;
  correo: string;
  rol: UserRole;
}

@Injectable()
export class AuthService {
  constructor(
    @InjectRepository(User) private readonly usersRepo: Repository<User>,
    @Inject(JwtService) private readonly jwtService: JwtService,
  ) {}

  async validateUser(correo: string, password: string): Promise<UsuarioAutenticado | null> {
    const usuario = await this.usersRepo.findOne({
      where: { correo: correo.trim().toLowerCase() },
    });
    if (!usuario) return null;

    if (usuario.estado !== UserEstado.ACTIVO) {
      throw new UnauthorizedException('Tu cuenta está bloqueada. Contacta al administrador.');
    }
    const coincide = await bcrypt.compare(password, usuario.password_hash);
    if (!coincide) return null;

    return { id: usuario.id, correo: usuario.correo, rol: usuario.rol };
  }

  async login(usuario: UsuarioAutenticado) {
    const token = this.jwtService.sign({
      sub: usuario.id,
      correo: usuario.correo,
      rol: usuario.rol,
    });
    return { token, accessToken: token, usuario: await this.perfil(usuario.id) };
  }

  async perfil(id: string): Promise<User> {
    const usuario = await this.usersRepo.findOne({ where: { id } });
    if (!usuario) throw new UnauthorizedException('Sesión inválida.');
    return usuario; // password_hash se excluye por @Exclude + ClassSerializerInterceptor
  }

  logout() {
    return { message: 'Sesión cerrada correctamente' };
  }
}
