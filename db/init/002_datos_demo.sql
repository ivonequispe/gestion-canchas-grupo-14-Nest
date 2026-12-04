-- Datos de ejemplo (opcional). Los usuarios se crean con: npm run db:seed (en backend/)
INSERT INTO cancha (nombre_cancha, descripcion, tipo_cancha, tipo_suelo, precio_hora, cubierta, estado) VALUES
  ('Cancha Fútbol 5 A', 'Césped sintético con iluminación LED', 'Fútbol', 'Césped sintético', 120.00, 'NO', 'Disponible'),
  ('Cancha Fútbol 7 B', 'Cancha amplia para 7 jugadores',        'Fútbol', 'Césped sintético', 180.00, 'NO', 'Disponible'),
  ('Cancha Básquet 1',  'Cancha techada de parquet',             'Básquet','Parquet',          100.00, 'SI', 'Disponible'),
  ('Cancha Vóley 1',    'Cancha de arena',                       'Vóley',  'Arena',             80.00, 'NO', 'Mantenimiento')
ON CONFLICT (nombre_cancha) DO NOTHING;

INSERT INTO horario (hora_inicio, hora_final, dia_semana, activo)
SELECT t.ini::time, t.fin::time, d, true
FROM generate_series(1,7) d,
     (VALUES ('08:00','10:00'),('10:00','12:00'),('14:00','16:00'),('16:00','18:00')) AS t(ini,fin)
WHERE NOT EXISTS (SELECT 1 FROM horario);

INSERT INTO disponibilidad (cod_cancha, cod_horario)
SELECT c.cod_cancha, h.cod_horario FROM cancha c CROSS JOIN horario h
WHERE c.estado = 'Disponible'
ON CONFLICT DO NOTHING;
