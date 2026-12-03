import { AlertTriangle, Check } from 'lucide-react'
import { DIAS, type DiaSemana, type Franja } from '../tipos'
import { cn } from '../utilidades'

/**
 * Grilla de días por franjas para marcar la disponibilidad de un docente (RF-16,
 * docs/diseno.md: "Mi disponibilidad"). Cada celda es un botón que se activa o desactiva.
 * Una franja de varios días (por ejemplo martes a jueves) se marca en todos sus días a la vez.
 *
 * Las franjas en las que el docente ya tiene clase en el horario vigente se muestran como
 * asignadas, con el código del grupo, y se pueden seguir marcando o desmarcando: la
 * disponibilidad es lo que el motor usa en el próximo horario. Si una franja asignada queda
 * como no disponible, se resalta en ámbar.
 */
export function GrillaDisponibilidad({
  franjas,
  seleccionadas,
  onCambiar,
  deshabilitada,
  asignadas,
}: {
  franjas: Franja[]
  seleccionadas: ReadonlySet<string>
  onCambiar: (seleccion: Set<string>) => void
  deshabilitada?: boolean
  /** Franja -> grupos que el docente dicta en ella según el horario vigente. */
  asignadas?: ReadonlyMap<string, string[]>
}) {
  const dias = DIAS.filter((d) => franjas.some((f) => f.dias.includes(d.valor)))
  const horarios = [
    ...new Set(franjas.map((f) => `${f.horaInicio}-${f.horaFin}`)),
  ].sort()
  const franjaEn = (dia: string, horario: string) =>
    franjas.find(
      (f) =>
        f.dias.includes(dia as DiaSemana) &&
        `${f.horaInicio}-${f.horaFin}` === horario,
    )

  const alternar = (ids: string[], activar: boolean) => {
    const nueva = new Set(seleccionadas)
    for (const id of ids) {
      if (activar) nueva.add(id)
      else nueva.delete(id)
    }
    onCambiar(nueva)
  }

  return (
    <div className="overflow-x-auto">
      <table className="sin-resaltado w-full min-w-[560px] border-separate border-spacing-1 text-sm">
        <thead>
          <tr>
            <th
              scope="col"
              className="sticky left-0 z-10 w-28 bg-superficie px-2 py-1 text-left text-xs font-semibold text-texto-suave"
            >
              Franja
            </th>
            {dias.map((dia) => {
              const ids = franjas
                .filter((f) => f.dias.includes(dia.valor))
                .map((f) => f.id)
              const todas = ids.every((id) => seleccionadas.has(id))
              return (
                <th
                  key={dia.valor}
                  scope="col"
                  className="px-1 py-1 text-xs font-semibold text-texto"
                >
                  <button
                    type="button"
                    disabled={deshabilitada}
                    onClick={() => alternar(ids, !todas)}
                    className="rounded px-1.5 py-0.5 hover:bg-superficie-2 disabled:cursor-default"
                    aria-label={
                      todas
                        ? `Quitar todo el ${dia.texto.toLowerCase()}`
                        : `Marcar todo el ${dia.texto.toLowerCase()}`
                    }
                    title={
                      todas
                        ? `Quitar todo el ${dia.texto.toLowerCase()}`
                        : `Marcar todo el ${dia.texto.toLowerCase()}`
                    }
                  >
                    {dia.corto}
                  </button>
                </th>
              )
            })}
          </tr>
        </thead>
        <tbody>
          {horarios.map((horario) => (
            <tr key={horario}>
              <th
                scope="row"
                className="sticky left-0 z-10 bg-superficie px-2 py-1 text-left font-mono text-xs font-normal whitespace-nowrap text-texto-suave"
              >
                {horario.replace('-', ' a ')}
              </th>
              {dias.map((dia) => {
                const franja = franjaEn(dia.valor, horario)
                if (!franja)
                  return (
                    <td
                      key={dia.valor}
                      className="rounded-lg bg-fondo/60"
                      aria-hidden
                    />
                  )
                const activa = seleccionadas.has(franja.id)
                const grupos = asignadas?.get(franja.id)
                const conClase = grupos
                  ? `, con clase de ${grupos.join(', ')}${activa ? '' : ' (en conflicto)'}`
                  : ''
                return (
                  <td key={dia.valor} className="p-0">
                    <button
                      type="button"
                      disabled={deshabilitada}
                      aria-pressed={activa}
                      aria-label={`${dia.texto} ${horario.replace('-', ' a ')}: ${activa ? 'disponible' : 'no disponible'}${conClase}`}
                      title={grupos ? `Clase: ${grupos.join(', ')}` : undefined}
                      onClick={() => alternar([franja.id], !activa)}
                      className={cn(
                        'flex h-10 w-full items-center justify-center gap-1 rounded-lg border px-1 text-xs font-medium transition duration-150 enabled:active:scale-95',
                        grupos
                          ? activa
                            ? 'border-primario bg-primario/10 text-primario'
                            : 'border-advertencia bg-advertencia/12 text-advertencia-texto'
                          : activa
                            ? 'border-exito bg-exito/12 text-exito-texto'
                            : 'border-borde bg-superficie text-texto-suave hover:border-primario/50',
                        deshabilitada && 'cursor-default opacity-70',
                      )}
                    >
                      {grupos ? (
                        <>
                          {!activa && (
                            <AlertTriangle
                              className="size-3.5 shrink-0"
                              aria-hidden
                            />
                          )}
                          <span className="truncate">{grupos.join(', ')}</span>
                        </>
                      ) : activa ? (
                        <Check className="size-4 animate-escalar" aria-hidden />
                      ) : null}
                    </button>
                  </td>
                )
              })}
            </tr>
          ))}
        </tbody>
      </table>
      {asignadas && asignadas.size > 0 && (
        <ul className="mt-3 flex flex-wrap gap-x-4 gap-y-1 text-xs text-texto-suave">
          <li className="flex items-center gap-1.5">
            <span className="size-3 rounded border border-exito bg-exito/12" />
            Disponible
          </li>
          <li className="flex items-center gap-1.5">
            <span className="size-3 rounded border border-primario bg-primario/10" />
            Con clase en el horario vigente
          </li>
          <li className="flex items-center gap-1.5">
            <span className="size-3 rounded border border-advertencia bg-advertencia/12" />
            Con clase, pero marcada como no disponible
          </li>
        </ul>
      )}
    </div>
  )
}
