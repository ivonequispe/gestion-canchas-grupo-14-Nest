import '../src/config/load-env';
import { readdirSync, readFileSync } from 'fs';
import { join, resolve } from 'path';
import { Client } from 'pg';

/**
 * Crea el usuario y la base de datos nuevos (si no existen) en tu PostgreSQL local
 * y ejecuta db/init/*.sql. Uso: npm run db:setup
 *
 * Necesita un usuario administrador de PostgreSQL (por defecto "postgres"):
 *   DB_ADMIN_USER / DB_ADMIN_PASSWORD en backend/.env
 */
async function main() {
  const host = process.env.DB_HOST ?? 'localhost';
  const port = Number(process.env.DB_PORT ?? 5432);
  const dbName = process.env.DB_DATABASE ?? 'gestion_canchas_db';
  const appUser = process.env.DB_USERNAME ?? 'gestion_canchas_app';
  const appPass = process.env.DB_PASSWORD ?? '';
  const adminUser = process.env.DB_ADMIN_USER ?? 'postgres';
  const adminPass = process.env.DB_ADMIN_PASSWORD ?? '';

  if (!/^[a-zA-Z0-9_]+$/.test(dbName) || !/^[a-zA-Z0-9_]+$/.test(appUser)) {
    throw new Error('DB_DATABASE y DB_USERNAME solo pueden tener letras, números y guion bajo.');
  }
  if (!appPass) throw new Error('Define DB_PASSWORD en backend/.env');

  const admin = new Client({ host, port, user: adminUser, password: adminPass, database: 'postgres' });
  await admin.connect();

  const rol = await admin.query('SELECT 1 FROM pg_roles WHERE rolname = $1', [appUser]);
  const clave = appPass.replace(/'/g, "''");
  if (rol.rowCount) {
    await admin.query(`ALTER ROLE ${appUser} WITH LOGIN PASSWORD '${clave}'`);
    console.log(`• Usuario ${appUser}: actualizado`);
  } else {
    await admin.query(`CREATE ROLE ${appUser} WITH LOGIN PASSWORD '${clave}'`);
    console.log(`• Usuario ${appUser}: creado`);
  }

  const db = await admin.query('SELECT 1 FROM pg_database WHERE datname = $1', [dbName]);
  if (db.rowCount) {
    console.log(`• Base ${dbName}: ya existía`);
  } else {
    await admin.query(`CREATE DATABASE ${dbName} OWNER ${appUser}`);
    console.log(`• Base ${dbName}: creada`);
  }
  await admin.end();

  // Las tablas se crean con el administrador y luego se entregan al usuario de la app
  const bd = new Client({ host, port, user: adminUser, password: adminPass, database: dbName });
  await bd.connect();
  const carpeta = resolve(__dirname, '..', '..', 'db', 'init');
  const incluirDemo = process.argv.includes('--demo');
  for (const archivo of readdirSync(carpeta).filter((f) => f.endsWith('.sql')).sort()) {
    if (archivo.includes('datos_demo') && !incluirDemo) continue;
    await bd.query(readFileSync(join(carpeta, archivo), 'utf8'));
    console.log(`• Ejecutado ${archivo}`);
  }
  await bd.query(`GRANT ALL ON ALL TABLES IN SCHEMA public TO ${appUser}`);
  await bd.query(`GRANT ALL ON ALL SEQUENCES IN SCHEMA public TO ${appUser}`);
  await bd.query(`ALTER SCHEMA public OWNER TO ${appUser}`);
  await bd.end();
  console.log('✔ Base de datos lista.');
}

main().catch((e) => {
  console.error('✖', e.message);
  process.exit(1);
});
