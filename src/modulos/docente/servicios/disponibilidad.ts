import { api } from '../../../compartido/api'
import type { AsignacionVigente, Franja } from '../../../compartido/tipos'

/** El docente consulta y registra su propia disponibilidad (RF-16). */
export const miDisponibilidad = {
  obtener: async () =>
    (await api.get<Franja[]>('/docentes/yo/disponibilidad')).data,
  /** Franjas en las que ya tiene clase en el horario vigente. */
  asignaciones: async () =>
    (await api.get<AsignacionVigente[]>('/docentes/yo/asignaciones-vigentes'))
      .data,
  guardar: async (franjaIds: string[]) =>
    (await api.put<Franja[]>('/docentes/yo/disponibilidad', { franjaIds }))
      .data,
}
