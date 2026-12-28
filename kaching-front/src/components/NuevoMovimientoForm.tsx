import { useRef, useState, type FormEvent } from 'react'
import { useMovimientos } from '../hooks/queries'
import { FRECUENCIA_LABEL, parseMonto } from '../lib/format'
import { inputClase } from '../lib/ui'
import type { Presupuesto, TipoEntidad } from '../types/api'
import ErrorMensaje from './ErrorMensaje'

interface Props {
  hoja: Presupuesto
  personaId: number
}

export default function NuevoMovimientoForm({ hoja, personaId }: Props) {
  const { crearGasto, crearIngreso } = useMovimientos(hoja.id)

  const [tipo, setTipo] = useState<TipoEntidad>('GASTO')
  const [monto, setMonto] = useState('')
  const [descripcion, setDescripcion] = useState('')
  const [error, setError] = useState<string | null>(null)
  const montoRef = useRef<HTMLInputElement>(null)

  const mutacion = tipo === 'GASTO' ? crearGasto : crearIngreso

  // Si la hoja tiene aporte recurrente, al elegir "Ingreso" se sugiere ese monto
  const sugerencia = hoja.montoRecurrente
    ? {
        monto: String(hoja.montoRecurrente),
        descripcion: `Ingreso ${FRECUENCIA_LABEL[hoja.frecuencia].toLowerCase()}`,
      }
    : null

  function elegirTipo(nuevo: TipoEntidad) {
    setTipo(nuevo)
    setError(null)

    const camposVacios = !monto && !descripcion
    const camposSonSugerencia =
      sugerencia !== null && monto === sugerencia.monto && descripcion === sugerencia.descripcion

    if (nuevo === 'INGRESO' && sugerencia && camposVacios) {
      setMonto(sugerencia.monto)
      setDescripcion(sugerencia.descripcion)
    } else if (nuevo === 'GASTO' && camposSonSugerencia) {
      setMonto('')
      setDescripcion('')
    }
  }

  function enviar(e: FormEvent) {
    e.preventDefault()
    const valor = parseMonto(monto)
    if (!valor || valor <= 0) {
      setError('Escribe un monto mayor a cero')
      return
    }
    if (!descripcion.trim()) {
      setError(tipo === 'GASTO' ? 'Escribe en qué se gastó' : 'Escribe el detalle del ingreso')
      return
    }
    setError(null)

    mutacion.mutate(
      { monto: valor, descripcion: descripcion.trim(), personaId },
      {
        onSuccess: () => {
          setMonto('')
          setDescripcion('')
          montoRef.current?.focus() // listo para anotar el siguiente
        },
      },
    )
  }

  const esGasto = tipo === 'GASTO'
  const claseTab = (activo: boolean) =>
    `flex-1 rounded-lg px-3 py-1.5 text-sm font-medium ${
      activo ? 'bg-white shadow-sm' : 'text-stone-500 hover:text-stone-700'
    }`

  return (
    <form onSubmit={enviar} className="rounded-3xl bg-white p-4 shadow-sm ring-1 ring-stone-200">
      <div className="mb-3 flex gap-1 rounded-xl bg-stone-100 p-1">
        <button type="button" onClick={() => elegirTipo('GASTO')} className={claseTab(esGasto)}>
          Gasto
        </button>
        <button type="button" onClick={() => elegirTipo('INGRESO')} className={claseTab(!esGasto)}>
          Ingreso
        </button>
      </div>

      <div className="grid grid-cols-[7.5rem_1fr] gap-2">
        <input
          ref={montoRef}
          value={monto}
          onChange={(e) => setMonto(e.target.value)}
          inputMode="numeric"
          placeholder="Monto"
          aria-label="Monto"
          className={inputClase}
        />
        <input
          value={descripcion}
          onChange={(e) => setDescripcion(e.target.value)}
          placeholder={esGasto ? '¿En qué se gastó?' : 'Detalle del ingreso'}
          aria-label="Descripción"
          className={inputClase}
        />
      </div>

      {error && <ErrorMensaje error={error} />}
      {mutacion.error && <ErrorMensaje error={mutacion.error} />}

      <button
        type="submit"
        disabled={mutacion.isPending}
        className={`mt-3 w-full rounded-xl px-4 py-2.5 text-sm font-semibold text-white shadow-sm disabled:cursor-not-allowed disabled:opacity-50 ${
          esGasto ? 'bg-stone-800 hover:bg-stone-900' : 'bg-emerald-600 hover:bg-emerald-700'
        }`}
      >
        {mutacion.isPending ? 'Guardando…' : esGasto ? 'Agregar gasto' : 'Agregar ingreso'}
      </button>
    </form>
  )
}
