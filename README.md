# Gestión de Canchas (proyecto independiente)

Módulo extraído del sistema CourtFlow: **canchas, horarios y disponibilidad**, con su **propia base de datos** (`gestion_canchas_db`) y el mismo diseño del frontend original.

```
gestion-canchas/
├── backend/     NestJS + TypeORM + PostgreSQL (API en :3000, prefijo /api)
├── frontend/    Next.js (en :3001) – mismas pantallas y estilos originales
├── db/init/     001_schema.sql (tablas) · 002_datos_demo.sql (opcional)
```

## Base de datos nueva
Tablas: `users` (solo login/roles), `cancha`, `horario`, `disponibilidad`.
Ya no existen reservas, pagos, eventos ni notificaciones.

## Puesta en marcha (PostgreSQL instalado en tu PC, sin Docker)
Requisitos: Node.js 20+ y PostgreSQL 14+ en ejecución.

```bash
# 1) Backend
cd backend
npm install
#    Edita backend/.env: pon en DB_ADMIN_PASSWORD la clave de tu usuario "postgres"
npm run db:setup -- --demo   # crea usuario + gestion_canchas_db + tablas (quita --demo si no quieres datos de ejemplo)
npm run db:seed              # crea admin@canchas.local / Admin12345!  y empleado@canchas.local / Empleado12345!
npm run start:dev            # API en http://localhost:3000/api

# 2) Frontend (otra terminal)
cd frontend
npm install
npm run dev                  # http://localhost:3001
```
`db:setup` no usa psql: se conecta con el usuario administrador de PostgreSQL, crea el usuario y la base nuevos y ejecuta `db/init/*.sql`. Es seguro repetirlo.

Alternativa manual (pgAdmin/psql): crea la BD `gestion_canchas_db` y ejecuta `db/init/001_schema.sql` (y opcionalmente `002_datos_demo.sql`).

Cambia las contraseñas y `JWT_SECRET` de `backend/.env` antes de producción (el `.env` incluido tiene un secreto nuevo generado, no el del proyecto original).

## API
| Método | Ruta | Rol |
|---|---|---|
| POST | /api/auth/login | público |
| GET | /api/public/canchas | público (solo Disponibles) |
| GET | /api/canchas, /canchas/disponibles, /canchas/:id | autenticado |
| POST/PATCH/DELETE | /api/canchas, /canchas/:id | ADMINISTRADOR |
| PATCH | /api/canchas/:id/estado | ADMIN, EMPLEADO |
| POST/DELETE | /api/canchas/:id/imagen | ADMINISTRADOR |
| CRUD | /api/horarios | lectura todos; escritura ADMIN |
| GET/POST/DELETE | /api/canchas/:id/horarios | ADMIN, EMPLEADO (GET también CLIENTE) |

## Cambios respecto al proyecto original
- Imágenes: se guardan en disco (`backend/uploads`, servidas en `/uploads`) en vez de Supabase Storage.
- Auth reducida a login/perfil con JWT (sin registro, correo ni verificación). `bcryptjs` en lugar de `bcrypt`.
- `CanchaService.tieneReservaVigente()` devuelve `false`: es el punto para integrar un futuro sistema de reservas.
- Frontend: solo `/login` y `/gestion-canchas/*`; se quitó el enlace a Analítica.
