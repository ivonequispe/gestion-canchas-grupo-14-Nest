import '../src/config/load-env';
import * as bcrypt from 'bcryptjs';
import { Client } from 'pg';

/** Crea (o actualiza) los usuarios iniciales. Uso: npm run db:seed */
async function main() {
  const client = new Client(
    process.env.DATABASE_URL
      ? { connectionString: process.env.DATABASE_URL }
      : {
          host: process.env.DB_HOST ?? 'localhost',
          port: Number(process.env.DB_PORT ?? 5432),
          user: process.env.DB_USERNAME,
          password: process.env.DB_PASSWORD,
          database: process.env.DB_DATABASE,
        },
  );
  await client.connect();

  const usuarios = [
    {
      nombres: 'Administrador',
      apellido: 'Sistema',
      correo: (process.env.SEED_ADMIN_EMAIL ?? 'admin@canchas.local').toLowerCase(),
      password: process.env.SEED_ADMIN_PASSWORD ?? 'Admin12345!',
      rol: 'ADMINISTRADOR',
    },
    {
      nombres: 'Empleado',
      apellido: 'Demo',
      correo: (process.env.SEED_EMPLEADO_EMAIL ?? 'empleado@canchas.local').toLowerCase(),
      password: process.env.SEED_EMPLEADO_PASSWORD ?? 'Empleado12345!',
      rol: 'EMPLEADO',
    },
  ];

  for (const u of usuarios) {
    const hash = await bcrypt.hash(u.password, 10);
    await client.query(
      `INSERT INTO users (nombres, apellido_paterno, correo, password_hash, rol)
       VALUES ($1,$2,$3,$4,$5)
       ON CONFLICT (correo) DO UPDATE SET password_hash = EXCLUDED.password_hash, rol = EXCLUDED.rol, updated_at = now()`,
      [u.nombres, u.apellido, u.correo, hash, u.rol],
    );
    console.log(`✔ ${u.rol}: ${u.correo}`);
  }
  await client.end();
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
