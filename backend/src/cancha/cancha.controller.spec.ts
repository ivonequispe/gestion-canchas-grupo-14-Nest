import { ROLES_KEY } from '../auth/jwt-auth.guard';
import { UserRole } from '../auth/user.entity';
import { CanchaController } from './cancha.controller';

describe('CanchaController', () => {
  it('permite cambiar el estado a administradores y empleados, pero no a clientes', () => {
    const roles = Reflect.getMetadata(
      ROLES_KEY,
      CanchaController.prototype.updateEstado,
    ) as UserRole[];

    expect(roles).toEqual([UserRole.ADMINISTRADOR, UserRole.EMPLEADO]);
    expect(roles).not.toContain(UserRole.CLIENTE);
  });
});
