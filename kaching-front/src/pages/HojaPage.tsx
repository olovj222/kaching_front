import { useCallback, useEffect, useMemo, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router'
import ErrorMensaje from '../components/ErrorMensaje'
import MovimientoItem from '../components/MovimientoItem'
import NuevoMovimientoForm from '../components/NuevoMovimientoForm'
import {
  useArchivarPresupuesto,
  useGastos,
  useIngresos,
  useMovimientos,
  usePresupuesto,
  useRestaurarPresupuesto,
} from '../hooks/queries'
import { usePersonaActual } from '../hooks/usePersonaActual'
import { mensajeDeError } from '../lib/errors'
import { FRECUENCIA_LABEL, formatCLP, timestamp } from '../lib/format'
import { btnPeligro, btnSecundario } from '../lib/ui'
import type { Movimiento } from '../types/movimiento'

// Si el cursor esta en un campo de texto, Ctrl+Z debe seguir deshaciendo el TEXTO
// (comportamiento normal del navegador), no el historial de la hoja.
function enCampoDeTexto(target: EventTarget | null): boolean {
  if (!(target instanceof HTMLElement)) return false
  return target.isContentEditable || ['INPUT', 'TEXTAREA', 'SELECT'].includes(target.tagName)
}

export default function HojaPage() {
  const { id } = useParams()
  const hojaId = Number(id)

  if (!Number.isInteger(hojaId)) {
    return (
      <div>
        <p className="text-stone-600">Esa hoja no existe.</p>
        <Link to="/" className="text-sm text-emerald-700 underline">
          ← Volver a mis hojas
        </Link>
      </div>
    )
  }

  return <HojaDetalle hojaId={hojaId} />
}

function HojaDetalle({ hojaId }: { hojaId: number }) {
  const navigate = useNavigate()
  const persona = usePersonaActual()
  const hoja = usePresupuesto(hojaId)
  const gastos = useGastos(hojaId)
  const ingresos = useIngresos(hojaId)
  const m = useMovimientos(hojaId)
  const archivar = useArchivarPresupuesto()
  const restaurar = useRestaurarPresupuesto()

  const [editando, setEditando] = useState<string | null>(null) // clave del movimiento en edicion
  const [errorLista, setErrorLista] = useState<string | null>(null)
  const [errorHistorial, setErrorHistorial] = useState<string | null>(null)

  const { mutate: mutarDeshacer, isPending: deshaciendo } = m.deshacer
  const { mutate: mutarRehacer, isPending: rehaciendo } = m.rehacer

  const soloLectura = hoja.data?.estado !== 'ACTIVO'
  const ocupado =
    deshaciendo ||
    rehaciendo ||
    m.editarGasto.isPending ||
    m.editarIngreso.isPending ||
    m.eliminarGasto.isPending ||
    m.eliminarIngreso.isPending

  // Gastos e ingresos en una sola lista, del mas reciente al mas antiguo
  const movimientos = useMemo<Movimiento[]>(() => {
    const lista: Movimiento[] = [
      ...(gastos.data ?? []).map((g) => ({
        clave: `GASTO-${g.id}`,
        tipo: 'GASTO' as const,
        id: g.id,
        monto: g.monto,
        descripcion: g.descripcion,
        persona: g.persona,
        fecha: g.fechaGasto,
      })),
      ...(ingresos.data ?? []).map((i) => ({
        clave: `INGRESO-${i.id}`,
        tipo: 'INGRESO' as const,
        id: i.id,
        monto: i.monto,
        descripcion: i.descripcion,
        persona: i.persona,
        fecha: i.fechaIngreso,
      })),
    ]
    return lista.sort((a, b) => timestamp(b.fecha) - timestamp(a.fecha))
  }, [gastos.data, ingresos.data])

  // ---------- Deshacer / rehacer ----------

  const deshacer = useCallback(() => {
    if (ocupado || soloLectura) return
    mutarDeshacer(persona.id, {
      onSuccess: () => setErrorHistorial(null),
      onError: (e) => setErrorHistorial(mensajeDeError(e)),
    })
  }, [ocupado, soloLectura, mutarDeshacer, persona.id])

  const rehacer = useCallback(() => {
    if (ocupado || soloLectura) return
    mutarRehacer(persona.id, {
      onSuccess: () => setErrorHistorial(null),
      onError: (e) => setErrorHistorial(mensajeDeError(e)),
    })
  }, [ocupado, soloLectura, mutarRehacer, persona.id])

  useEffect(() => {
    function alPresionar(e: KeyboardEvent) {
      if (!(e.ctrlKey || e.metaKey)) return
      const tecla = e.key.toLowerCase()
      const esDeshacer = tecla === 'z' && !e.shiftKey
      const esRehacer = (tecla === 'z' && e.shiftKey) || tecla === 'y'
      if (!esDeshacer && !esRehacer) return
      if (enCampoDeTexto(e.target)) return

      e.preventDefault()
      if (esDeshacer) deshacer()
      else rehacer()
    }

    window.addEventListener('keydown', alPresionar)
    return () => window.removeEventListener('keydown', alPresionar)
  }, [deshacer, rehacer])

  // ---------- Editar / eliminar un movimiento ----------

  function guardar(mov: Movimiento, monto: number, descripcion: string) {
    setErrorLista(null)
    const body = { monto, descripcion, personaId: persona.id }
    const opciones = {
      onSuccess: () => setEditando(null),
      onError: (e: unknown) => setErrorLista(mensajeDeError(e)),
    }

    if (mov.tipo === 'GASTO') m.editarGasto.mutate({ id: mov.id, body }, opciones)
    else m.editarIngreso.mutate({ id: mov.id, body }, opciones)
  }

  function eliminar(mov: Movimiento) {
    setErrorLista(null)
    const opciones = { onError: (e: unknown) => setErrorLista(mensajeDeError(e)) }
    const vars = { id: mov.id, personaId: persona.id }

    if (mov.tipo === 'GASTO') m.eliminarGasto.mutate(vars, opciones)
    else m.eliminarIngreso.mutate(vars, opciones)
  }

  // ---------- Pantalla ----------

  // Se mira "data" primero: si un refresco falla pero ya hay datos, se sigue mostrando la hoja
  const h = hoja.data
  if (!h) {
    if (hoja.isError) {
      return (
        <div>
          <Link to="/" className="text-sm text-emerald-700 underline">
            ← Volver a mis hojas
          </Link>
          <ErrorMensaje error={hoja.error} />
        </div>
      )
    }
    return <p className="text-stone-500">Cargando hoja…</p>
  }

  const cargandoMovimientos = gastos.isPending || ingresos.isPending
  const errorCarga = gastos.error ?? ingresos.error

  return (
    <div className="space-y-4">
      <Link to="/" className={`${btnSecundario} inline-block`}>
        ← Mis hojas
      </Link>

      <section className="rounded-3xl bg-white p-5 shadow-sm ring-1 ring-stone-200">
        <p className="text-sm text-stone-500">
          {FRECUENCIA_LABEL[h.frecuencia]}
          {h.montoRecurrente ? ` · aporte ${formatCLP(h.montoRecurrente)}` : ''}
        </p>
        <h1 className="mt-1 text-xl font-bold">{h.nombre}</h1>
        <p
          className={`mt-3 text-4xl font-bold tabular-nums ${
            h.balanceActual < 0 ? 'text-red-600' : 'text-emerald-700'
          }`}
        >
          {formatCLP(h.balanceActual)}
        </p>
        <p className="text-xs text-stone-500">Saldo disponible</p>

        {!soloLectura && (
          <div className="mt-4 flex gap-2">
            <button
              type="button"
              onClick={deshacer}
              disabled={ocupado}
              title="Deshacer (Ctrl+Z)"
              className={btnSecundario}
            >
              ↶ Deshacer
            </button>
            <button
              type="button"
              onClick={rehacer}
              disabled={ocupado}
              title="Rehacer (Ctrl+Mayús+Z)"
              className={btnSecundario}
            >
              ↷ Rehacer
            </button>
          </div>
        )}
        {errorHistorial && <ErrorMensaje error={errorHistorial} />}
      </section>

      {soloLectura && (
        <div className="rounded-2xl bg-amber-50 p-4 text-sm text-amber-900 ring-1 ring-amber-200">
          <p>Esta hoja está en la papelera: solo puedes verla.</p>
          <button
            type="button"
            disabled={restaurar.isPending}
            onClick={() => restaurar.mutate(h.id)}
            className={`${btnSecundario} mt-3`}
          >
            {restaurar.isPending ? 'Restaurando…' : 'Restaurar hoja'}
          </button>
          {restaurar.error && <ErrorMensaje error={restaurar.error} />}
        </div>
      )}

      {!soloLectura && <NuevoMovimientoForm hoja={h} personaId={persona.id} />}

      <section>
        <h2 className="mb-3 mt-2 text-sm font-semibold uppercase tracking-wide text-stone-500">
          Movimientos
        </h2>

        {errorCarga && <ErrorMensaje error={errorCarga} />}
        {errorLista && <ErrorMensaje error={errorLista} />}

        {cargandoMovimientos ? (
          <p className="text-stone-500">Cargando movimientos…</p>
        ) : movimientos.length === 0 ? (
          <p className="rounded-2xl border border-dashed border-stone-300 p-6 text-center text-stone-500">
            Aún no hay movimientos. Anota el primer gasto arriba.
          </p>
        ) : (
          <ul className="space-y-2">
            {movimientos.map((mov) => (
              <MovimientoItem
                key={mov.clave}
                movimiento={mov}
                editando={editando === mov.clave}
                ocupado={ocupado}
                soloLectura={soloLectura}
                onEditar={() => {
                  setErrorLista(null)
                  setEditando(mov.clave)
                }}
                onCancelar={() => setEditando(null)}
                onGuardar={(monto, descripcion) => guardar(mov, monto, descripcion)}
                onEliminar={() => eliminar(mov)}
              />
            ))}
          </ul>
        )}
      </section>

      {!soloLectura && (
        <div className="pt-6 text-center">
          <button
            type="button"
            disabled={archivar.isPending}
            onClick={() => archivar.mutate(h.id, { onSuccess: () => navigate('/') })}
            className={btnPeligro}
          >
            {archivar.isPending ? 'Archivando…' : 'Archivar hoja'}
          </button>
          {archivar.error && <ErrorMensaje error={archivar.error} />}
        </div>
      )}
    </div>
  )
}