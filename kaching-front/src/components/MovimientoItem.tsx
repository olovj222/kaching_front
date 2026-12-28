import { useState, type FormEvent } from 'react'
import { formatCLP, formatFecha, parseMonto } from '../lib/format'
import { btnPrimario, btnSecundario, inputClase } from '../lib/ui'
import type { Movimiento } from '../types/movimiento'

interface Props {
  movimiento: Movimiento
  editando: boolean
  ocupado: boolean
  soloLectura: boolean
  onEditar: () => void
  onCancelar: () => void
  onGuardar: (monto: number, descripcion: string) => void
  onEliminar: () => void
}

// Estilo Google Keep: tocas el movimiento para editarlo, y la X lo elimina.
// Eliminar no pide confirmacion porque se puede deshacer con Ctrl+Z.
export default function MovimientoItem({
  movimiento,
  editando,
  ocupado,
  soloLectura,
  onEditar,
  onCancelar,
  onGuardar,
  onEliminar,
}: Props) {
  if (editando) {
    return (
      <EditorMovimiento
        movimiento={movimiento}
        ocupado={ocupado}
        onCancelar={onCancelar}
        onGuardar={onGuardar}
      />
    )
  }

  const esIngreso = movimiento.tipo === 'INGRESO'

  return (
    <li className="flex items-center gap-1 rounded-2xl bg-white pr-2 shadow-sm ring-1 ring-stone-200">
      <button
        type="button"
        onClick={onEditar}
        disabled={soloLectura || ocupado}
        className="flex min-w-0 flex-1 items-center justify-between gap-3 px-4 py-3 text-left disabled:cursor-default"
      >
        <span className="min-w-0">
          <span className="block truncate font-medium">{movimiento.descripcion}</span>
          <span className="block text-xs text-stone-500">
            {movimiento.persona.nombre} · {formatFecha(movimiento.fecha)}
            {esIngreso ? ' · ingreso' : ''}
          </span>
        </span>
        <span
          className={`shrink-0 font-semibold tabular-nums ${
            esIngreso ? 'text-emerald-700' : 'text-stone-900'
          }`}
        >
          {esIngreso ? '+' : '−'}
          {formatCLP(movimiento.monto)}
        </span>
      </button>

      {!soloLectura && (
        <button
          type="button"
          onClick={onEliminar}
          disabled={ocupado}
          aria-label={`Eliminar ${movimiento.descripcion}`}
          className="rounded-full px-3 py-2 text-stone-400 hover:bg-red-50 hover:text-red-600 disabled:opacity-50"
        >
          ✕
        </button>
      )}
    </li>
  )
}

interface EditorProps {
  movimiento: Movimiento
  ocupado: boolean
  onCancelar: () => void
  onGuardar: (monto: number, descripcion: string) => void
}

function EditorMovimiento({ movimiento, ocupado, onCancelar, onGuardar }: EditorProps) {
  const [monto, setMonto] = useState(String(movimiento.monto))
  const [descripcion, setDescripcion] = useState(movimiento.descripcion)
  const [error, setError] = useState<string | null>(null)

  function enviar(e: FormEvent) {
    e.preventDefault()
    const valor = parseMonto(monto)
    if (!valor || valor <= 0) {
      setError('El monto debe ser mayor a cero')
      return
    }
    if (!descripcion.trim()) {
      setError('Escribe una descripción')
      return
    }
    onGuardar(valor, descripcion.trim())
  }

  return (
    <li className="rounded-2xl bg-white p-3 shadow-sm ring-2 ring-emerald-300">
      <form
        onSubmit={enviar}
        onKeyDown={(e) => {
          if (e.key === 'Escape') onCancelar()
        }}
        className="space-y-2"
      >
        <input
          value={descripcion}
          onChange={(e) => setDescripcion(e.target.value)}
          aria-label="Descripción"
          className={inputClase}
          autoFocus
        />
        <input
          value={monto}
          onChange={(e) => setMonto(e.target.value)}
          inputMode="numeric"
          aria-label="Monto"
          className={inputClase}
        />
        {error && <p className="text-sm text-red-600">{error}</p>}
        <div className="flex justify-end gap-2">
          <button type="button" onClick={onCancelar} className={btnSecundario}>
            Cancelar
          </button>
          <button type="submit" disabled={ocupado} className={btnPrimario}>
            Guardar
          </button>
        </div>
      </form>
    </li>
  )
}
