/** Roles del sistema según la entidad USUARIO (Figura 6.8). */
export type Rol = 'ADMIN' | 'DOCENTE' | 'ESTUDIANTE'

export interface UsuarioSesion {
  id: string
  nombre: string
  email: string
  rol: Rol
  /** false hasta que acepta el aviso de privacidad en su primer ingreso (Ley 1581 de 2012). */
  autorizoDatos: boolean
}

/** Respuesta de POST /auth/login (RF-01). */
export interface RespuestaInicioSesion {
  accessToken: string
  refreshToken: string
  usuario: UsuarioSesion
}

/** Respuesta de POST /auth/refresh (RF-02). */
export interface RespuestaRenovacion {
  accessToken: string
  refreshToken: string
}

/** Respuesta paginada estándar (RNF-29). */
export interface Pagina<T> {
  datos: T[]
  total: number
  page: number
  size: number
}

export const NOMBRE_ROL: Record<Rol, string> = {
  ADMIN: 'Administrador',
  DOCENTE: 'Docente',
  ESTUDIANTE: 'Estudiante',
}

/** Cuenta de usuario tal como la devuelve GET /usuarios (RF-06). */
export interface UsuarioAdmin {
  id: string
  nombre: string
  email: string
  rol: Rol
  activo: boolean
  codigo: string | null
  especialidad: string | null
  cargaMaximaSemanal: number | null
}

/** Registro del Audit Log (RF-08). */
export interface RegistroAuditoria {
  id: string
  fechaHora: string
  modulo: string
  accion: string
  detalle: string | null
  ip: string | null
  usuario: { id: string; nombre: string; email: string; rol: Rol }
}

/** Configuración académica (RF-09 a RF-16). */
export type DiaSemana = 'LUN' | 'MAR' | 'MIE' | 'JUE' | 'VIE' | 'SAB'
export type Jornada = 'MAÑANA' | 'TARDE' | 'NOCHE'
export type TipoAula = 'SALON' | 'LAB' | 'VIRTUAL'

export const DIAS: Array<{ valor: DiaSemana; texto: string; corto: string }> = [
  { valor: 'LUN', texto: 'Lunes', corto: 'Lun' },
  { valor: 'MAR', texto: 'Martes', corto: 'Mar' },
  { valor: 'MIE', texto: 'Miércoles', corto: 'Mié' },
  { valor: 'JUE', texto: 'Jueves', corto: 'Jue' },
  { valor: 'VIE', texto: 'Viernes', corto: 'Vie' },
  { valor: 'SAB', texto: 'Sábado', corto: 'Sáb' },
]

/**
 * Días de una franja en texto corto: "Mar a Jue" si son tres o más seguidos,
 * "Lun y Vie" o "Sáb" en los demás casos.
 */
export function textoDias(dias: readonly DiaSemana[]): string {
  const indices = DIAS.map((d, i) => (dias.includes(d.valor) ? i : -1)).filter(
    (i) => i >= 0,
  )
  const cortos = indices.map((i) => DIAS[i]!.corto)
  const seguidos = indices.every((i, k) => k === 0 || i === indices[k - 1]! + 1)
  if (cortos.length >= 3 && seguidos)
    return `${cortos[0]} a ${cortos[cortos.length - 1]}`
  if (cortos.length <= 1) return cortos.join('')
  return `${cortos.slice(0, -1).join(', ')} y ${cortos[cortos.length - 1]}`
}

export interface Periodo {
  id: string
  nombre: string
  fechaInicio: string
  fechaFin: string
  activo: boolean
}

export interface Nivel {
  id: string
  codigo: string
  nombre: string
  idioma: string
}

export interface Curso {
  id: string
  nombre: string
  intensidadHoraria: number
  nivelIdioma: Nivel
}

export interface Grupo {
  id: string
  codigo: string
  cupoMaximo: number
  jornada: Jornada
  /** Horas semanales del grupo si difieren de las del curso (por ejemplo 6 en intensivo). */
  intensidadHoraria: number | null
  codigoAcceso: string
  curso: Curso
}

export interface Aula {
  id: string
  codigo: string
  capacidad: number
  tipo: TipoAula
  activa: boolean
}

/** Franja en la que el docente tiene clase en el horario vigente, con los grupos que dicta. */
export interface AsignacionVigente {
  franjaId: string
  grupos: string[]
}

export interface Franja {
  id: string
  /** Días en que se repite el bloque, por ejemplo MAR, MIE y JUE. */
  dias: DiaSemana[]
  horaInicio: string
  horaFin: string
  bloque: number
}

export interface DocenteConfig {
  id: string
  usuarioId: string
  nombre: string
  email: string
  activo: boolean
  especialidad: string
  cargaMaximaSemanal: number
  franjasDisponibles: number
}

/** Horarios generados por el motor de IA (RF-17 a RF-25). */
export type EstadoValidacion =
  | 'APROBADO'
  | 'APROBADO_CON_AJUSTES'
  | 'RECHAZADO'
  | 'RESPUESTA_INVALIDA'
  | 'AJUSTES_INVALIDOS'
  | 'TIEMPO_AGOTADO'
  | 'CUOTA_AGOTADA'
  | 'ERROR'
  | 'SIN_CONFIGURAR'

export interface HorarioResumen {
  id: string
  periodo: { id: string; nombre: string }
  fitness: number
  generaciones: number
  tiempoEjecucionMs: number
  intentos: number
  validadoGemini: boolean
  estadoValidacion: EstadoValidacion
  motivoValidacion: string | null
  archivado: boolean
  tiposAulaExcluidos: TipoAula[]
  totalAsignaciones: number
  creadoEn: string
}

export interface AsignacionDetalle {
  posicion: number
  grupo: {
    id: string
    codigo: string
    curso: string
    idioma: string
    nivel: string
    jornada: Jornada
  } | null
  docente: { id: string; nombre: string } | null
  aula: { id: string; codigo: string; tipo: TipoAula } | null
  franja: {
    id: string
    dias: DiaSemana[]
    horaInicio: string
    horaFin: string
    bloque: number
  } | null
}

export interface ObservacionGemini {
  tipo:
    | 'ESPECIALIDAD'
    | 'CONTINUIDAD_DOCENTE'
    | 'DISTRIBUCION_SEMANAL'
    | 'JORNADA'
    | 'OTRO'
  severidad: 'ALTA' | 'MEDIA' | 'BAJA'
  descripcion: string
  asignaciones: number[]
}

export interface HorarioDetalle extends HorarioResumen {
  validacion: {
    estado: EstadoValidacion
    modelo: string
    tiempoMs: number
    detalle: string | null
    observaciones: ObservacionGemini[]
    ajustesAplicados: Array<{ posicion: number; motivo: string }>
    /** Rondas con Gemini: 2 si tuvo que corregir sus ajustes. */
    rondas?: number
  }
  asignaciones: AsignacionDetalle[]
}

/** Inscripción de un estudiante a un grupo (RF-26, RF-27). */
export interface Inscripcion {
  id: string
  activo: boolean
  fechaInscripcion: string
  fechaBaja: string | null
  grupo: {
    id: string
    codigo: string
    jornada: Jornada
    curso: string
    idioma: string
    nivel: string
  }
}
