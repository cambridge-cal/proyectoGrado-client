import { useQuery } from '@tanstack/react-query'
import { mensajeDeError } from '../../../../compartido/api'
import { grupos } from '../../servicios/configuracion'

/**
 * Lo que pasa al eliminar un grupo (RF-12): se borran sus inscripciones, las cuentas y
 * las evaluaciones se conservan, y si el grupo está en el horario vigente se avisa que
 * conviene regenerarlo.
 */
export function AvisoEliminarGrupo({ grupoId }: { grupoId: string }) {
  const impacto = useQuery({
    queryKey: ['grupos', grupoId, 'impacto-eliminacion'],
    queryFn: () => grupos.impactoEliminacion(grupoId),
  })

  if (impacto.isPending) return <p>Revisando qué se afecta…</p>
  if (impacto.isError) return <p>{mensajeDeError(impacto.error)}</p>

  const { inscritos, enHorarioActivo } = impacto.data
  return (
    <div className="space-y-2">
      <p>
        {inscritos === 0
          ? 'El grupo no tiene estudiantes inscritos.'
          : `${inscritos === 1 ? 'Hay 1 estudiante inscrito' : `Hay ${inscritos} estudiantes inscritos`} que ${inscritos === 1 ? 'perderá' : 'perderán'} el acceso al grupo.`}{' '}
        Las cuentas de los estudiantes y las evaluaciones se conservan.
      </p>
      {enHorarioActivo && (
        <p className="font-medium text-advertencia-texto">
          El grupo está en el horario vigente: sus clases quedarán sin grupo y
          conviene regenerar el horario.
        </p>
      )}
    </div>
  )
}
