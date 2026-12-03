import { screen, waitFor } from '@testing-library/react'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import type { Franja } from '../../../compartido/tipos'
import { errorApi } from '../../../pruebas/errores'
import { renderizar } from '../../../pruebas/renderizar'
import { franjas } from '../../admin/servicios/configuracion'
import { miDisponibilidad } from '../servicios/disponibilidad'
import { DisponibilidadDocente } from './DisponibilidadDocente'

vi.mock('../../admin/servicios/configuracion', () => ({
  franjas: { todas: vi.fn() },
}))
vi.mock('../servicios/disponibilidad', () => ({
  miDisponibilidad: {
    obtener: vi.fn(),
    guardar: vi.fn(),
    asignaciones: vi.fn(),
  },
}))

const f = (
  id: string,
  dia: Franja['dias'][number] | Franja['dias'],
  horaInicio: string,
  horaFin: string,
): Franja => ({
  id,
  dias: Array.isArray(dia) ? dia : [dia],
  horaInicio,
  horaFin,
  bloque: 1,
})
const lunes7 = f('a', 'LUN', '07:00', '09:00')
const lunes9 = f('b', 'LUN', '09:00', '11:00')
const martes7 = f('c', 'MAR', '07:00', '09:00')

describe('Mi disponibilidad (RF-16)', () => {
  beforeEach(() => {
    vi.resetAllMocks()
    vi.mocked(franjas.todas).mockResolvedValue([lunes7, lunes9, martes7])
    vi.mocked(miDisponibilidad.obtener).mockResolvedValue([martes7])
    vi.mocked(miDisponibilidad.asignaciones).mockResolvedValue([])
  })

  it('marca un día completo desde su encabezado y guarda', async () => {
    vi.mocked(miDisponibilidad.guardar).mockResolvedValue([
      lunes7,
      lunes9,
      martes7,
    ])
    const { usuario } = renderizar(<DisponibilidadDocente />)
    expect(await screen.findByText('1 franjas disponibles')).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Guardar' })).toBeDisabled()
    await usuario.click(
      screen.getByRole('button', { name: 'Marcar todo el lunes' }),
    )
    expect(
      screen.getByText('3 franjas disponibles · cambios sin guardar'),
    ).toBeInTheDocument()
    await usuario.click(screen.getByRole('button', { name: 'Guardar' }))
    await waitFor(() =>
      expect(miDisponibilidad.guardar).toHaveBeenCalledWith(['c', 'a', 'b']),
    )
    expect(
      await screen.findByText(/Se guardó tu disponibilidad/),
    ).toBeInTheDocument()
  })

  it('una franja de varios días se marca en todos sus días a la vez', async () => {
    const bloque = f('d', ['MAR', 'MIE', 'JUE'], '08:00', '10:00')
    vi.mocked(franjas.todas).mockResolvedValue([bloque])
    vi.mocked(miDisponibilidad.obtener).mockResolvedValue([])
    const { usuario } = renderizar(<DisponibilidadDocente />)
    const miercoles = await screen.findByRole('button', {
      name: 'Miércoles 08:00 a 10:00: no disponible',
    })
    await usuario.click(miercoles)
    for (const dia of ['Martes', 'Miércoles', 'Jueves'])
      expect(
        screen.getByRole('button', {
          name: `${dia} 08:00 a 10:00: disponible`,
        }),
      ).toHaveAttribute('aria-pressed', 'true')
    expect(
      screen.getByText('1 franjas disponibles · cambios sin guardar'),
    ).toBeInTheDocument()
  })

  it('muestra sus clases del horario vigente y deja marcarlas como no disponibles', async () => {
    vi.mocked(miDisponibilidad.asignaciones).mockResolvedValue([
      { franjaId: 'c', grupos: ['LJ-1830-FRA-I'] },
    ])
    vi.mocked(miDisponibilidad.guardar).mockResolvedValue([])
    const { usuario } = renderizar(<DisponibilidadDocente />)
    const conClase = await screen.findByRole('button', {
      name: 'Martes 07:00 a 09:00: disponible, con clase de LJ-1830-FRA-I',
    })
    expect(conClase).toHaveTextContent('LJ-1830-FRA-I')
    expect(screen.queryByText(/quedó marcada como no disponible/)).toBeNull()

    await usuario.click(conClase)
    expect(
      screen.getByRole('button', {
        name: 'Martes 07:00 a 09:00: no disponible, con clase de LJ-1830-FRA-I (en conflicto)',
      }),
    ).toHaveAttribute('aria-pressed', 'false')
    expect(
      screen.getByText(
        /1 franja con clase en el horario vigente quedó marcada/,
      ),
    ).toBeInTheDocument()
    await usuario.click(screen.getByRole('button', { name: 'Guardar' }))
    await waitFor(() =>
      expect(miDisponibilidad.guardar).toHaveBeenCalledWith([]),
    )
  })

  it('explica el error cuando la cuenta no tiene perfil de docente', async () => {
    vi.mocked(miDisponibilidad.obtener).mockRejectedValue(
      errorApi(403, 'Tu cuenta no tiene perfil de docente.'),
    )
    renderizar(<DisponibilidadDocente />)
    expect(
      await screen.findByText('Tu cuenta no tiene perfil de docente.'),
    ).toBeInTheDocument()
  })
})
