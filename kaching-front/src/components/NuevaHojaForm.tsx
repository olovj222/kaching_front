import { useState, type FormEvent } from 'react'
import { useNavigate } from 'react-router'
import { useCrearPresupuesto } from '../hooks/queries'
import { FRECUENCIA_LABEL, FRECUENCIAS, parseMonto } from '../lib/format'
import { btnPrimario, btnSecundario, inputClase } from '../lib/ui'
import type { Frecuencia } from '../types/api'
import ErrorMensaje from './ErrorMensaje'

export default function NuevaHojaForm({ onCerrar }: { onCerrar: () => void }) {
  const navigate = useNavigate()
  const crear = useCrearPresupuesto()

  const [nombre, setNombre] = useState('')
  const [montoInicial, setMontoInicial] = useState('')
  const [frecuencia, setFrecuencia] = useState<Frecuencia>('UNICO')
  const [montoRecurrente, setMontoRecurrente] = useState('')
  const [error, setError] = useState<string | null>(null)

  function enviar(e: FormEvent) {
    e.preventDefault()
    if (!nombre.trim()) {
      setError('Ponle un nombre a la hoja (por ejemplo, Supermercado)')
      return
    }
    setError(null)

    crear.mutate(
      {
        nombre: nombre.trim(),
        montoInicial: parseMonto(montoInicial) ?? 0,
        frecuencia,
        montoRecurrente: frecuencia === 'UNICO' ? null : parseMonto(montoRecurrente),
      },
      { onSuccess: (hoja) => navigate(`/hoja/${hoja.id}`) },
    )
  }

  return (
    <form
      onSubmit={enviar}
      className="mb-6 space-y-3 rounded-3xl bg-white p-5 shadow-sm ring-1 ring-stone-200"
    >
      <h2 className="text-lg font-semibold">Nueva hoja</h2>

      <label className="block text-sm font-medium text-stone-700">
        Nombre
        <input
          value={nombre}
          onChange={(e) => setNombre(e.target.value)}
          placeholder="Supermercado, Gastos varios…"
          className={`${inputClase} mt-1`}
          autoFocus
        />
      </label>

      <label className="block text-sm font-medium text-stone-700">
        Presupuesto inicial
        <input
          value={montoInicial}
          onChange={(e) => setMontoInicial(e.target.value)}
          inputMode="numeric"
          placeholder="100000"
          className={`${inputClase} mt-1`}
        />
      </label>

      <label className="block text-sm font-medium text-stone-700">
        ¿Cada cuánto se repite el aporte?
        <select
          value={frecuencia}
          onChange={(e) => setFrecuencia(e.target.value as Frecuencia)}
          className={`${inputClase} mt-1`}
        >
          {FRECUENCIAS.map((f) => (
            <option key={f} value={f}>
              {f === 'UNICO' ? 'No se repite (único)' : FRECUENCIA_LABEL[f]}
            </option>
          ))}
        </select>
      </label>

      {frecuencia !== 'UNICO' && (
        <label className="block text-sm font-medium text-stone-700">
          Monto de cada aporte
          <input
            value={montoRecurrente}
            onChange={(e) => setMontoRecurrente(e.target.value)}
            inputMode="numeric"
            placeholder="100000"
            className={`${inputClase} mt-1`}
          />
          <span className="mt-1 block text-xs font-normal text-stone-500">
            Solo es una sugerencia: el aporte lo agregas tú con un botón cuando corresponda.
          </span>
        </label>
      )}

      {error && <ErrorMensaje error={error} />}
      {crear.error && <ErrorMensaje error={crear.error} />}

      <div className="flex justify-end gap-2 pt-1">
        <button type="button" onClick={onCerrar} className={btnSecundario}>
          Cancelar
        </button>
        <button type="submit" disabled={crear.isPending} className={btnPrimario}>
          {crear.isPending ? 'Creando…' : 'Crear hoja'}
        </button>
      </div>
    </form>
  )
}
