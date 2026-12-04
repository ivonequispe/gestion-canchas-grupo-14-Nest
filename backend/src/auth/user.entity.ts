import { Exclude } from 'class-transformer';
import {
  Column,
  CreateDateColumn,
  Entity,
  PrimaryGeneratedColumn,
  UpdateDateColumn,
} from 'typeorm';

export enum UserRole {
  ADMINISTRADOR = 'ADMINISTRADOR',
  EMPLEADO = 'EMPLEADO',
  CLIENTE = 'CLIENTE',
}

export enum UserEstado {
  ACTIVO = 'Activo',
  BLOQUEADO = 'Bloqueado',
}

/**
 * Usuario mínimo del módulo: solo lo necesario para iniciar sesión y aplicar
 * permisos por rol. No incluye registro público ni verificación de correo.
 */
@Entity('users')
export class User {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ type: 'varchar', length: 100 })
  nombres: string;

  @Column({ name: 'apellido_paterno', type: 'varchar', length: 100 })
  apellido_paterno: string;

  @Column({ type: 'varchar', length: 150, unique: true })
  correo: string;

  @Exclude()
  @Column({ name: 'password_hash', type: 'varchar', length: 255 })
  password_hash: string;

  @Column({ type: 'varchar', length: 20, default: UserRole.CLIENTE })
  rol: UserRole;

  @Column({ type: 'varchar', length: 20, default: UserEstado.ACTIVO })
  estado: UserEstado;

  @CreateDateColumn({ name: 'created_at', type: 'timestamptz' })
  created_at: Date;

  @UpdateDateColumn({ name: 'updated_at', type: 'timestamptz' })
  updated_at: Date;
}
