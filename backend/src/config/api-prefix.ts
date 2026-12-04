/** Prefijo HTTP real de la API (por defecto "api"). */
export function prefijoApi(): string {
  const configurado = (process.env.API_PREFIX || 'api')
    .trim()
    .replace(/^\/+|\/+$/g, '');
  return configurado || 'api';
}
