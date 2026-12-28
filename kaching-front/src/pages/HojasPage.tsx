import { useState } from 'react'
import { Link } from 'react-router'
import ErrorMensaje from '../components/ErrorMensaje'
import NuevaHojaForm from '../components/NuevaHojaForm'
import { usePresupuestos } from '../hooks/queries'
import { FRECUENCIA_LABEL, formatCLP } from '../lib/format'
import { btnPrimario, btnSecundario } from '../lib/ui'
import type { Presupuesto } from '../types/api'

function IconoPapelera() {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={2}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className="h-[18px] w-[18px] text-red-600"
    >
      <path d="M3 6h18" />
      <path d="M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6" />
      <path d="M8 6V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2" />
      <line x1="10" x2="10" y1="11" y2="17" />
      <line x1="14" x2="14" y1="11" y2="17" />
    </svg>
  )
}

function HojaCard({ hoja }: { hoja: Presupuesto }) {
  const negativo = hoja.balanceActual < 0

  return (
    <Link
      to={`/hoja/${hoja.id}`}
      className="block rounded-3xl bg-white p-5 shadow-sm ring-1 ring-stone-200 transition hover:shadow-md hover:ring-emerald-300 active:bg-stone-50"
    >
      <p className="truncate text-lg font-semibold">{hoja.nombre}</p>
      <p
        className={`mt-2 text-3xl font-bold tabular-nums ${
          negativo ? 'text-red-600' : 'text-emerald-700'
        }`}
      >
        {formatCLP(hoja.balanceActual)}
      </p>
      <p className="mt-2 text-xs text-stone-500">
        {FRECUENCIA_LABEL[hoja.frecuencia]}
        {hoja.montoRecurrente ? ` · aporte ${formatCLP(hoja.montoRecurrente)}` : ''}
      </p>
    </Link>
  )
}

export default function HojasPage() {
  const { data: hojas, isPending, error } = usePresupuestos('ACTIVO')
  const [creando, setCreando] = useState(false)

  return (
    <>
      <div className="mb-4 flex items-center justify-between">
        <h1 className="text-2xl font-bold">Mis hojas</h1>
        {!creando && (
          <button type="button" onClick={() => setCreando(true)} className={btnPrimario}>
            + Nueva hoja
          </button>
        )}
      </div>

      {creando && <NuevaHojaForm onCerrar={() => setCreando(false)} />}

      {isPending && <p className="text-stone-500">Cargando hojas…</p>}
      {error && <ErrorMensaje error={error} />}

      {hojas && hojas.length === 0 && !creando && (
        <p className="rounded-2xl border border-dashed border-stone-300 p-8 text-center text-stone-500">
          Aún no hay hojas. Crea la primera, por ejemplo “Supermercado”.
        </p>
      )}

      {hojas && hojas.length > 0 && (
        <ul className="grid gap-4 sm:grid-cols-2">
          {hojas.map((hoja) => (
            <li key={hoja.id}>
              <HojaCard hoja={hoja} />
            </li>
          ))}
        </ul>
      )}

      <div className="mt-10 text-center">
        <Link to="/papelera" className={`${btnSecundario} inline-flex items-center gap-2`}>
          <IconoPapelera />
          Papelera
        </Link>
      </div>
    </>
  )
}