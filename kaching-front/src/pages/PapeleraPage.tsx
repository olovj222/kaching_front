import { Link } from 'react-router'
import ErrorMensaje from '../components/ErrorMensaje'
import { useEliminarPresupuestoDefinitivo, usePresupuestos, useRestaurarPresupuesto } from '../hooks/queries'
import { formatCLP } from '../lib/format'
import { btnSecundario } from '../lib/ui'
import type { Presupuesto } from '../types/api'

export default function PapeleraPage() {
  const { data: hojas, isPending, error } = usePresupuestos('ARCHIVADO')
  const restaurar = useRestaurarPresupuesto()
  const eliminar = useEliminarPresupuestoDefinitivo()
  const ocupado = restaurar.isPending || eliminar.isPending

  function eliminarParaSiempre(hoja: Presupuesto) {
    const confirmado = window.confirm(
      `¿Eliminar “${hoja.nombre}” para siempre? Se borrarán también todos sus gastos e ingresos y no se puede deshacer.`,
    )
    if (confirmado) eliminar.mutate(hoja.id)
  }

  return (
    <>
      <Link to="/" className={`${btnSecundario} inline-block`}>        ← Mis hojas
      </Link>
      <h1 className="mb-4 mt-2 text-2xl font-bold">Papelera</h1>

      {isPending && <p className="text-stone-500">Cargando…</p>}
      {error && <ErrorMensaje error={error} />}
      {restaurar.error && <ErrorMensaje error={restaurar.error} />}
      {eliminar.error && <ErrorMensaje error={eliminar.error} />}

      {hojas && hojas.length === 0 && (
        <p className="rounded-2xl border border-dashed border-stone-300 p-8 text-center text-stone-500">
          La papelera está vacía.
        </p>
      )}

      {hojas && hojas.length > 0 && (
        <ul className="space-y-3">
          {hojas.map((hoja) => (
            <li
              key={hoja.id}
              className="rounded-2xl bg-white p-4 shadow-sm ring-1 ring-stone-200"
            >
              <Link to={`/hoja/${hoja.id}`} className="block">
                <p className="font-semibold">{hoja.nombre}</p>
                <p className="text-sm text-stone-500">Saldo {formatCLP(hoja.balanceActual)}</p>
              </Link>
              <div className="mt-3 flex gap-2">
                <button
                  type="button"
                  disabled={ocupado}
                  onClick={() => restaurar.mutate(hoja.id)}
                  className={btnSecundario}
                >
                  {restaurar.isPending && restaurar.variables === hoja.id
                    ? 'Restaurando…'
                    : 'Restaurar'}
                </button>
                <button
                  type="button"
                  disabled={ocupado}
                  onClick={() => eliminarParaSiempre(hoja)}
                  className="rounded-xl px-4 py-2.5 text-sm font-medium text-red-600 hover:bg-red-50 disabled:opacity-50"
                >
                  {eliminar.isPending && eliminar.variables === hoja.id
                    ? 'Eliminando…'
                    : 'Eliminar para siempre'}
                </button>
              </div>
            </li>
          ))}
        </ul>
      )}
    </>
  )
}