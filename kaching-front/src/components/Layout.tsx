import { useEffect, useRef, useState } from 'react'
import { useIsFetching, useQueryClient } from '@tanstack/react-query'
import { Link, Outlet } from 'react-router'
import { usePersonaId } from '../context/PersonaContext'
import { usePersonaActual } from '../hooks/usePersonaActual'

type EstadoRefresco = 'reposo' | 'actualizando' | 'listo' | 'error'

const CLASE_BOTON: Record<EstadoRefresco, string> = {
  reposo: 'bg-stone-100 text-stone-700 hover:bg-stone-200',
  actualizando: 'bg-stone-100 text-stone-700 opacity-70',
  listo: 'bg-emerald-100 text-emerald-700',
  error: 'bg-red-100 text-red-700',
}

function IconoRefrescar({ girando }: { girando: boolean }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={2}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className={`h-5 w-5 ${girando ? 'animate-spin motion-reduce:animate-none' : ''}`}
    >
      <path d="M21 12a9 9 0 1 1-9-9c2.52 0 4.93 1 6.74 2.74L21 8" />
      <path d="M21 3v5h-5" />
    </svg>
  )
}

function IconoCheck() {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={2.5}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className="h-5 w-5"
    >
      <path d="M20 6 9 17l-5-5" />
    </svg>
  )
}

export default function Layout() {
  const persona = usePersonaActual()
  const { cambiar } = usePersonaId()
  const queryClient = useQueryClient()
  const cargandoAlgo = useIsFetching() > 0

  const [refresco, setRefresco] = useState<EstadoRefresco>('reposo')
  const temporizador = useRef<ReturnType<typeof setTimeout> | undefined>(undefined)

  useEffect(() => () => clearTimeout(temporizador.current), [])

  // La app solo se actualiza al abrirla o con este boton.
  async function actualizar() {
    clearTimeout(temporizador.current)
    setRefresco('actualizando')

    // El giro dura al menos 0,6 s, aunque el servidor responda al tiro
    const pausaMinima = new Promise((resolver) => setTimeout(resolver, 600))

    let resultado: EstadoRefresco = 'listo'
    try {
      // throwOnError: si algo falla, no se afirma "actualizado"
      await Promise.all([
        queryClient.invalidateQueries(undefined, { throwOnError: true }),
        pausaMinima,
      ])
    } catch {
      resultado = 'error'
    }

    setRefresco(resultado)
    temporizador.current = setTimeout(() => setRefresco('reposo'), 2500)
  }

  const girando = refresco === 'actualizando' || cargandoAlgo
  const mostrarAviso = refresco === 'listo' || refresco === 'error'

  return (
    <div className="min-h-dvh">
      <header className="sticky top-0 z-40 border-b border-stone-200 bg-white/90 backdrop-blur">
        <div className="mx-auto flex max-w-3xl items-center justify-between px-4 py-3">
          <Link to="/" className="text-lg font-bold text-emerald-700">
            Kaching
          </Link>

          <div className="flex items-center gap-2">
            <div className="relative">
              <button
                type="button"
                onClick={actualizar}
                disabled={refresco === 'actualizando'}
                aria-label="Actualizar datos"
                title="Actualizar datos"
                className={`flex h-9 w-9 items-center justify-center rounded-full transition-colors ${CLASE_BOTON[refresco]}`}
              >
                {refresco === 'listo' ? <IconoCheck /> : <IconoRefrescar girando={girando} />}
              </button>

              {mostrarAviso && (
                <span
                  role="status"
                  className={`absolute right-0 top-full mt-2 animate-aparecer whitespace-nowrap rounded-lg px-3 py-1.5 text-xs font-medium text-white shadow-lg motion-reduce:animate-none ${
                    refresco === 'listo' ? 'bg-emerald-600' : 'bg-red-600'
                  }`}
                >
                  {refresco === 'listo' ? '✓ Todo está actualizado' : 'No se pudo actualizar'}
                </span>
              )}
            </div>

            <button
              type="button"
              onClick={cambiar}
              title="Cambiar de persona"
              className="rounded-full bg-stone-100 px-3 py-1.5 text-sm hover:bg-stone-200"
            >
              {persona.nombre} · cambiar
            </button>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-3xl px-4 py-6">
        <Outlet />
      </main>
    </div>
  )
}