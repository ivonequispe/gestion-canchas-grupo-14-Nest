/**
 * Utilidades de horas (HH:mm) usadas por horarios y disponibilidad.
 * Extraídas del módulo de reservas original para que este proyecto no dependa de él.
 */

/** Devuelve "HH:mm" o '' si el valor no es una hora válida. Acepta "HH:mm:ss". */
export function normalizarHora(hora: string | null | undefined): string {
  if (typeof hora !== 'string') return '';
  const coincidencia = /^(\d{1,2}):(\d{2})(?::\d{2}(?:\.\d+)?)?$/.exec(hora.trim());
  if (!coincidencia) return '';
  const horas = Number(coincidencia[1]);
  const minutos = Number(coincidencia[2]);
  if (!Number.isInteger(horas) || !Number.isInteger(minutos)) return '';
  if (horas < 0 || horas > 23 || minutos < 0 || minutos > 59) return '';
  return `${String(horas).padStart(2, '0')}:${String(minutos).padStart(2, '0')}`;
}

/** Minutos desde medianoche; NaN si la hora no es válida. */
export function horaAMinutos(hora: string | null | undefined): number {
  const normalizada = normalizarHora(hora);
  if (!normalizada) return Number.NaN;
  const [horas, minutos] = normalizada.split(':').map(Number);
  return horas * 60 + minutos;
}

/** Duración en minutos entre dos horas; NaN si el rango no es válido. */
export function calcularDuracionMinutos(horaInicio: string, horaFin: string): number {
  const inicio = horaAMinutos(horaInicio);
  const fin = horaAMinutos(horaFin);
  if (!Number.isFinite(inicio) || !Number.isFinite(fin) || fin <= inicio) {
    return Number.NaN;
  }
  return fin - inicio;
}

/** true si [inicioA, finA) y [inicioB, finB) se superponen. */
export function rangosSeSolapan(
  inicioA: string,
  finA: string,
  inicioB: string,
  finB: string,
): boolean {
  const aInicio = horaAMinutos(inicioA);
  const aFin = horaAMinutos(finA);
  const bInicio = horaAMinutos(inicioB);
  const bFin = horaAMinutos(finB);
  if (![aInicio, aFin, bInicio, bFin].every(Number.isFinite)) return false;
  return aInicio < bFin && aFin > bInicio;
}
