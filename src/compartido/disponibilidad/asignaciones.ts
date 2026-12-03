import type { AsignacionVigente } from '../tipos'

/** Franja -> grupos, a partir de las asignaciones vigentes del docente. */
export function mapaAsignadas(
  asignaciones: AsignacionVigente[] | undefined,
): Map<string, string[]> {
  return new Map((asignaciones ?? []).map((a) => [a.franjaId, a.grupos]))
}
