import { Aviso } from '../ui'

/**
 * Avisa cuando una franja en la que el docente ya tiene clase quedó marcada como no
 * disponible: el horario vigente no cambia solo, hay que regenerarlo.
 */
export function AvisoConflictosHorario({
  asignadas,
  seleccionadas,
}: {
  asignadas: ReadonlyMap<string, string[]>
  seleccionadas: ReadonlySet<string>
}) {
  const conflictos = [...asignadas.keys()].filter(
    (id) => !seleccionadas.has(id),
  ).length
  if (conflictos === 0) return null
  return (
    <Aviso tipo="advertencia">
      {conflictos === 1
        ? '1 franja con clase en el horario vigente quedó marcada como no disponible.'
        : `${conflictos} franjas con clase en el horario vigente quedaron marcadas como no disponibles.`}{' '}
      El horario actual no cambia solo: regenéralo para que el motor lo tenga en
      cuenta.
    </Aviso>
  )
}
