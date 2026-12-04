export const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3000/api';

type ApiRecord = Record<string, unknown>;

export type CanchaApi = {
  cod_cancha: number;
  nombre: string;
  descripcion?: string | null;
  tipo: string;
  superficie: string;
  precio_hora: number;
  cubierta: string;
  estado: string;
  imagen_url?: string | null;
};

export type HorarioApi = {
  cod_horario: number;
  hora_inicio: string;
  hora_fin: string;
  diaSemana?: number | null;
  activo?: boolean;
};

export type AuthUser = {
  id?: string;
  nombres?: string;
  apellido_paterno?: string;
  apellido_materno?: string;
  fecha_nacimiento?: string;
  correo?: string;
  celular?: string;
  rol?: string;
  estado?: string;
};

type AuthResponse = {
  token?: string;
  accessToken?: string;
  usuario: AuthUser;
};

type CanchaForm = {
  nombre: string;
  descripcion?: string | null;
  tipo: string;
  superficie: string;
  precio_hora: string | number;
  cubierta?: string;
  estado: string;
};

function estadoCancha(estado: string): string {
  const valores: Record<string, string> = {
    disponible: 'Disponible',
    mantenimiento: 'Mantenimiento',
    inactiva: 'Inactiva',
  };
  return valores[estado.toLowerCase()] ?? estado;
}

function cuerpoCancha(data: CanchaForm, incluirEstado = true) {
  return {
    nombreCancha: data.nombre,
    ...(data.descripcion !== undefined ? { descripcion: data.descripcion } : {}),
    tipoCancha: data.tipo,
    tipoSuelo: data.superficie,
    precioHora: Number(data.precio_hora),
    cubierta: data.cubierta ?? 'NO',
    ...(incluirEstado ? { estado: estadoCancha(data.estado) } : {}),
  };
}

async function comprobar(respuesta: Response, mensaje: string): Promise<unknown> {
  if (!respuesta.ok) {
    const detalle = await respuesta.text().catch(() => '');
    let mensajeAmigable = detalle || mensaje;
    if (detalle) {
      try {
        const cuerpo = JSON.parse(detalle) as { message?: unknown };
        if (typeof cuerpo.message === 'string') {
          mensajeAmigable = cuerpo.message;
        } else if (
          Array.isArray(cuerpo.message) &&
          cuerpo.message.every((parte) => typeof parte === 'string')
        ) {
          mensajeAmigable = cuerpo.message.join(' · ');
        }
      } catch {
        // La respuesta no era JSON; se conserva el texto legible del servidor.
      }
    }
    throw new Error(mensajeAmigable);
  }
  if (respuesta.status === 204) return null;
  const texto = await respuesta.text();
  return texto ? JSON.parse(texto) as unknown : null;
}

async function solicitar<T = unknown>(url: string, opciones: RequestInit | undefined, mensaje: string): Promise<T> {
  try {
    return await comprobar(await fetch(url, opciones), mensaje) as T;
  } catch (error) {
    if (error instanceof TypeError) {
      throw new Error(`${mensaje}. Verifica que el backend esté disponible.`);
    }
    throw error;
  }
}

function adaptarCancha(item: ApiRecord): CanchaApi {
  return {
    cod_cancha: Number(item.codCancha ?? item.cod_cancha ?? 0),
    nombre: String(item.nombreCancha ?? item.nombre ?? ''),
    descripcion: item.descripcion == null ? null : String(item.descripcion),
    tipo: String(item.tipoCancha ?? item.tipo ?? ''),
    superficie: String(item.tipoSuelo ?? item.superficie ?? item.ubicacion ?? ''),
    precio_hora: Number(item.precioHora ?? item.precio_hora ?? 0),
    cubierta: String(item.cubierta ?? 'NO'),
    estado: String(item.estado ?? '').toLowerCase(),
    imagen_url: item.imagenUrl == null && item.imagen_url == null
      ? null
      : String(item.imagenUrl ?? item.imagen_url),
  };
}

function adaptarHorario(item: ApiRecord): HorarioApi {
  const dia = item.diaSemana ?? item.dia_semana;
  return {
    cod_horario: Number(item.codHorario ?? item.cod_horario ?? item.id ?? 0),
    hora_inicio: String(item.horaInicio ?? item.hora_inicio ?? ''),
    hora_fin: String(item.horaFinal ?? item.hora_fin ?? item.horaFin ?? ''),
    diaSemana: dia == null ? null : Number(dia),
    activo: item.activo !== false,
  };
}

function objectRows(data: unknown): ApiRecord[] {
  return Array.isArray(data)
    ? data.filter((item): item is ApiRecord => typeof item === 'object' && item !== null && !Array.isArray(item))
    : [];
}

function rows<T>(data: unknown): T[] {
  return Array.isArray(data) ? data as T[] : [];
}

export const CanchasService = {
  async getPublicas<T = CanchaApi>(): Promise<T[]> {
    const data = await solicitar<unknown>(`${API_URL}/public/canchas`, { cache: 'no-store' }, 'No se pudieron cargar las canchas disponibles');
    return objectRows(data).map(adaptarCancha) as T[];
  },
  async getAll<T = CanchaApi>(): Promise<T[]> {
    const data = await solicitar<unknown>(`${API_URL}/canchas`, tokenRequestOptions({ cache: 'no-store' }), 'No se pudieron cargar las canchas');
    return objectRows(data).map(adaptarCancha) as T[];
  },
  async getDisponibles<T = CanchaApi>(): Promise<T[]> {
    const data = await solicitar<unknown>(`${API_URL}/canchas/disponibles`, tokenRequestOptions({ cache: 'no-store' }), 'No se pudieron cargar las canchas disponibles');
    return objectRows(data).map(adaptarCancha) as T[];
  },
  async create(data: CanchaForm): Promise<CanchaApi> {
    const result = await solicitar<ApiRecord>(`${API_URL}/canchas`, tokenRequestOptions({ method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(cuerpoCancha(data)) }), 'No se pudo crear la cancha');
    return adaptarCancha(result);
  },
  async update(id: number, data: CanchaForm): Promise<CanchaApi> {
    const result = await solicitar<ApiRecord>(`${API_URL}/canchas/${id}`, tokenRequestOptions({ method: 'PATCH', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(cuerpoCancha(data, false)) }), 'No se pudo actualizar los datos de la cancha');
    return adaptarCancha(result);
  },
  async updateEstado(id: number, estado: string) {
    return solicitar(`${API_URL}/canchas/${id}/estado`, tokenRequestOptions({ method: 'PATCH', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ estado: estadoCancha(estado) }) }), 'No se pudo actualizar el estado de la cancha');
  },
  async delete(id: number) {
    return solicitar(`${API_URL}/canchas/${id}`, tokenRequestOptions({ method: 'DELETE' }), 'No se pudo eliminar la cancha');
  },
  async subirImagen(id: number, archivo: File): Promise<CanchaApi> {
    const formData = new FormData();
    formData.append('imagen', archivo);
    const result = await solicitar<ApiRecord>(`${API_URL}/canchas/${id}/imagen`, tokenRequestOptions({ method: 'POST', body: formData }), 'No se pudo subir la imagen de la cancha');
    return adaptarCancha(result);
  },
  async quitarImagen(id: number): Promise<CanchaApi> {
    const result = await solicitar<ApiRecord>(`${API_URL}/canchas/${id}/imagen`, tokenRequestOptions({ method: 'DELETE' }), 'No se pudo quitar la imagen de la cancha');
    return adaptarCancha(result);
  },
};

export const HorariosService = {
  async getAll<T = HorarioApi>(): Promise<T[]> {
    const data = await solicitar<unknown>(`${API_URL}/horarios`, tokenRequestOptions({ cache: 'no-store' }), 'No se pudieron cargar los horarios');
    return objectRows(data).map(adaptarHorario) as T[];
  },
  async create(data: { hora_inicio: string; hora_fin: string; diaSemana?: number | null; activo?: boolean }) {
    const cuerpo: Record<string, unknown> = { horaInicio: data.hora_inicio, horaFinal: data.hora_fin };
    if (data.diaSemana !== undefined) cuerpo.diaSemana = data.diaSemana;
    if (data.activo !== undefined) cuerpo.activo = data.activo;
    return solicitar(`${API_URL}/horarios`, tokenRequestOptions({ method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(cuerpo) }), 'No se pudo crear el horario');
  },
  async update(id: number, data: { hora_inicio: string; hora_fin: string; diaSemana?: number | null; activo?: boolean }) {
    const cuerpo: Record<string, unknown> = { horaInicio: data.hora_inicio, horaFinal: data.hora_fin };
    if (data.diaSemana !== undefined) cuerpo.diaSemana = data.diaSemana;
    if (data.activo !== undefined) cuerpo.activo = data.activo;
    return solicitar(`${API_URL}/horarios/${id}`, tokenRequestOptions({ method: 'PATCH', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(cuerpo) }), 'No se pudo actualizar el horario');
  },
  async delete(id: number) {
    return solicitar(`${API_URL}/horarios/${id}`, tokenRequestOptions({ method: 'DELETE' }), 'No se pudo eliminar el horario');
  },
};

export const DisponibilidadService = {
  async listar<T = HorarioApi>(codCancha: number): Promise<T[]> {
    const data = await solicitar<unknown>(`${API_URL}/canchas/${codCancha}/horarios`, tokenRequestOptions({ cache: 'no-store' }), 'No se pudo cargar la disponibilidad');
    return objectRows(data).map(adaptarHorario) as T[];
  },
  async asignar(codCancha: number, codHorario: number) {
    return solicitar(`${API_URL}/canchas/${codCancha}/horarios`, tokenRequestOptions({ method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ codHorario }) }), 'No se pudo asignar la disponibilidad');
  },
  async crearFranja(codCancha: number, data: { diaSemana: number; horaInicio: string; horaFin: string; activo?: boolean }) {
    return solicitar(`${API_URL}/canchas/${codCancha}/horarios`, tokenRequestOptions({ method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(data) }), 'No se pudo crear la franja horaria');
  },
  async quitar(codCancha: number, codHorario: number) {
    await solicitar(`${API_URL}/canchas/${codCancha}/horarios/${codHorario}`, tokenRequestOptions({ method: 'DELETE' }), 'No se pudo quitar la disponibilidad');
  },
};

function tokenRequestOptions(options: RequestInit = {}): RequestInit {
  const token = typeof window !== 'undefined'
    ? window.localStorage.getItem('access_token') ?? window.localStorage.getItem('token')
    : null;
  const headers = new Headers(options.headers);
  if (token) headers.set('Authorization', `Bearer ${token}`);
  return { ...options, headers };
}

export const AuthService = {
  async login(correo: string, password: string): Promise<AuthResponse> {
    return solicitar<AuthResponse>(`${API_URL}/auth/login`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ correo, password }) }, 'No se pudo iniciar sesión');
  },
  async perfil(): Promise<AuthUser> {
    return solicitar<AuthUser>(`${API_URL}/auth/perfil`, tokenRequestOptions({ cache: 'no-store' }), 'No se pudo cargar tu perfil');
  },
  cerrarSesion() {
    if (typeof window !== 'undefined') {
      window.localStorage.removeItem('access_token');
      window.localStorage.removeItem('token');
      window.localStorage.removeItem('usuario');
    }
  },
};
