import { useState } from 'react'
import type { AsignacionDetalle, Jornada } from '../tipos'
import { Selector } from '../ui'
import { NOMBRE_JORNADA } from './formato'

export interface Filtros {
  docente: string
  aula: string
  nivel: string
  jornada: string
}
const ORDEN_JORNADAS: Jornada[] = ['MAÑANA', 'TARDE', 'NOCHE']
const SIN_FILTROS: Filtros = { docente: '', aula: '', nivel: '', jornada: '' }

const unicos = <T,>(
  lista: Array<T | null | undefined>,
  clave: (x: T) => string,
) => [
  ...new Map(
    lista.filter((x): x is T => x != null).map((x) => [clave(x), x]),
  ).values(),
]

/** Filtros por docente, aula, nivel y jornada de la grilla (Figma 03b). */
export function useFiltrosHorario(
  asignaciones: AsignacionDetalle[],
  { conDocente = true } = {},
) {
  const [filtros, setFiltros] = useState<Filtros>(SIN_FILTROS)
  const docentes = unicos(
    asignaciones.map((a) => a.docente),
    (d) => d.id,
  ).sort((a, b) => a.nombre.localeCompare(b.nombre))
  const aulas = unicos(
    asignaciones.map((a) => a.aula),
    (a) => a.id,
  ).sort((a, b) => a.codigo.localeCompare(b.codigo))
  // Los niveles salen de los grupos del horario: la academia usa sus propios códigos de nivel.
  const niveles = [
    ...new Set(asignaciones.map((a) => a.grupo?.nivel).filter(Boolean)),
  ].sort((a, b) => a!.localeCompare(b!)) as string[]
  const jornadas = ORDEN_JORNADAS.filter((j) =>
    asignaciones.some((a) => a.grupo?.jornada === j),
  )

  const filtradas = asignaciones.filter(
    (a) =>
      (!filtros.docente || a.docente?.id === filtros.docente) &&
      (!filtros.aula || a.aula?.id === filtros.aula) &&
      (!filtros.nivel || a.grupo?.nivel === filtros.nivel) &&
      (!filtros.jornada || a.grupo?.jornada === filtros.jornada),
  )
  const cambiar =
    (campo: keyof Filtros) => (e: { target: { value: string } }) =>
      setFiltros((f) => ({ ...f, [campo]: e.target.value }))

  const controles = (
    <div className="flex flex-wrap gap-3">
      {conDocente && (
        <Selector
          etiqueta="Docente"
          value={filtros.docente}
          onChange={cambiar('docente')}
          opciones={[
            { valor: '', texto: 'Todos' },
            ...docentes.map((d) => ({ valor: d.id, texto: d.nombre })),
          ]}
          className="w-full sm:w-52"
        />
      )}
      <Selector
        etiqueta="Aula"
        value={filtros.aula}
        onChange={cambiar('aula')}
        opciones={[
          { valor: '', texto: 'Todas' },
          ...aulas.map((a) => ({ valor: a.id, texto: a.codigo })),
        ]}
        className="w-full sm:w-40"
      />
      <Selector
        etiqueta="Nivel"
        value={filtros.nivel}
        onChange={cambiar('nivel')}
        opciones={[
          { valor: '', texto: 'Todos' },
          ...niveles.map((n) => ({ valor: n, texto: n })),
        ]}
        className="w-full sm:w-40"
      />
      <Selector
        etiqueta="Jornada"
        value={filtros.jornada}
        onChange={cambiar('jornada')}
        opciones={[
          { valor: '', texto: 'Todas' },
          ...jornadas.map((j) => ({ valor: j, texto: NOMBRE_JORNADA[j] })),
        ]}
        className="w-full sm:w-40"
      />
    </div>
  )
  return { controles, filtradas }
}
