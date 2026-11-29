import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it } from 'vitest'
import { clase } from '../../pruebas/horario'
import type { AsignacionDetalle } from '../tipos'
import { useFiltrosHorario } from './FiltrosHorario'

function Prueba({ asignaciones }: { asignaciones: AsignacionDetalle[] }) {
  const { controles, filtradas } = useFiltrosHorario(asignaciones)
  return (
    <>
      {controles}
      <ul>
        {filtradas.map((a) => (
          <li key={a.posicion}>{a.grupo?.codigo}</li>
        ))}
      </ul>
    </>
  )
}

describe('useFiltrosHorario', () => {
  it('filtra por los códigos de nivel propios de la academia', async () => {
    render(
      <Prueba
        asignaciones={[
          clase('LUN', '17:00', '18:30', 'LV-1700-ING-III', 'ING-INT'),
          clase('SAB', '08:30', '12:00', 'SA-0830-PB-4A', 'PB-PRIM'),
        ]}
      />,
    )
    const nivel = screen.getByLabelText('Nivel')
    expect(
      [...nivel.querySelectorAll('option')].map((o) => o.textContent),
    ).toEqual(['Todos', 'ING-INT', 'PB-PRIM'])

    await userEvent.selectOptions(nivel, 'ING-INT')
    expect(screen.getAllByRole('listitem').map((li) => li.textContent)).toEqual(
      ['LV-1700-ING-III'],
    )
  })

  it('ordena las jornadas de la mañana a la noche', () => {
    const noche = clase('LUN', '18:30', '20:00', 'N1')
    noche.grupo!.jornada = 'NOCHE'
    const tarde = clase('LUN', '14:00', '16:00', 'T1')
    tarde.grupo!.jornada = 'TARDE'
    render(
      <Prueba asignaciones={[noche, tarde, clase('LUN', '08:00', '10:00')]} />,
    )
    const opciones = [
      ...screen.getByLabelText('Jornada').querySelectorAll('option'),
    ].map((o) => o.textContent)
    expect(opciones).toEqual(['Todas', 'Mañana', 'Tarde', 'Noche'])
  })
})
