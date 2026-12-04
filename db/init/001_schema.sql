-- Base de datos propia del módulo Gestión de Canchas: gestion_canchas_db
-- Tablas: users (acceso), cancha, horario, disponibilidad

CREATE EXTENSION IF NOT EXISTS "pgcrypto";

CREATE TABLE IF NOT EXISTS users (
  id               uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  nombres          varchar(100) NOT NULL,
  apellido_paterno varchar(100) NOT NULL,
  correo           varchar(150) NOT NULL UNIQUE,
  password_hash    varchar(255) NOT NULL,
  rol              varchar(20)  NOT NULL DEFAULT 'CLIENTE',
  estado           varchar(20)  NOT NULL DEFAULT 'Activo',
  created_at       timestamptz  NOT NULL DEFAULT now(),
  updated_at       timestamptz  NOT NULL DEFAULT now(),
  CONSTRAINT users_rol_valido    CHECK (rol IN ('ADMINISTRADOR','EMPLEADO','CLIENTE')),
  CONSTRAINT users_estado_valido CHECK (estado IN ('Activo','Bloqueado'))
);

CREATE TABLE IF NOT EXISTS cancha (
  cod_cancha    serial PRIMARY KEY,
  nombre_cancha varchar(100) NOT NULL UNIQUE,
  descripcion   varchar(500),
  tipo_cancha   varchar(50)  NOT NULL,
  tipo_suelo    varchar(50)  NOT NULL,
  precio_hora   numeric(12,2) NOT NULL CHECK (precio_hora > 0),
  cubierta      varchar(2) DEFAULT 'NO' CHECK (cubierta IN ('SI','NO')),
  estado        varchar(30) NOT NULL DEFAULT 'Disponible'
                CHECK (estado IN ('Disponible','Mantenimiento','Inactiva')),
  imagen_url    text
);

CREATE TABLE IF NOT EXISTS horario (
  cod_horario serial PRIMARY KEY,
  hora_inicio time NOT NULL,
  hora_final  time NOT NULL,
  dia_semana  smallint,
  activo      boolean NOT NULL DEFAULT true,
  CONSTRAINT horario_rango_valido      CHECK (hora_final > hora_inicio),
  CONSTRAINT horario_dia_semana_valido CHECK (dia_semana IS NULL OR dia_semana BETWEEN 1 AND 7)
);

CREATE TABLE IF NOT EXISTS disponibilidad (
  cod_cancha  integer NOT NULL REFERENCES cancha(cod_cancha)   ON DELETE CASCADE,
  cod_horario integer NOT NULL REFERENCES horario(cod_horario) ON DELETE CASCADE,
  PRIMARY KEY (cod_cancha, cod_horario)
);

CREATE INDEX IF NOT EXISTS idx_cancha_estado          ON cancha (estado);
CREATE INDEX IF NOT EXISTS idx_cancha_tipo            ON cancha (tipo_cancha);
CREATE INDEX IF NOT EXISTS idx_horario_dia_hora       ON horario (dia_semana, hora_inicio);
CREATE INDEX IF NOT EXISTS idx_disponibilidad_horario ON disponibilidad (cod_horario);
