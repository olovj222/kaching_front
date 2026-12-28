import type { ReactNode } from 'react'
import { Route, Routes } from 'react-router'
import Layout from './components/Layout'
import PersonaPicker from './components/PersonaPicker'
import ServerWakingBanner from './components/ServerWakingBanner'
import { usePersonaId } from './context/PersonaContext'
import { usePersonas } from './hooks/queries'
import { mensajeDeError } from './lib/errors'
import { btnPrimario } from './lib/ui'
import HojaPage from './pages/HojaPage'
import HojasPage from './pages/HojasPage'
import NoEncontradaPage from './pages/NoEncontradaPage'
import PapeleraPage from './pages/PapeleraPage'

function PantallaCentrada({ children }: { children: ReactNode }) {
  return (
    <main className="mx-auto flex min-h-dvh max-w-md flex-col items-center justify-center gap-4 p-6 text-center">
      {children}
    </main>
  )
}

function Contenido() {
  const { personaId } = usePersonaId()
  const personas = usePersonas()

  // Hasta tener la lista de personas no se sabe quien eres. Ojo: se mira "data" primero,
  // porque un refresco fallido no debe reemplazar toda la app por una pantalla de error.
  const lista = personas.data
  if (!lista) {
    if (personas.isError) {
      return (
        <PantallaCentrada>
          <p className="text-red-700">{mensajeDeError(personas.error)}</p>
          <button type="button" onClick={() => personas.refetch()} className={btnPrimario}>
            Reintentar
          </button>
        </PantallaCentrada>
      )
    }
    return (
      <PantallaCentrada>
        <p className="text-stone-500">Conectando con el servidor…</p>
      </PantallaCentrada>
    )
  }

  // Sin persona elegida (o si la guardada ya no existe/esta inactiva): se pregunta quien eres
  const elegida = lista.find((p) => p.id === personaId)
  if (!elegida) return <PersonaPicker personas={lista} />

  return (
    <Routes>
      <Route element={<Layout />}>
        <Route index element={<HojasPage />} />
        <Route path="hoja/:id" element={<HojaPage />} />
        <Route path="papelera" element={<PapeleraPage />} />
        <Route path="*" element={<NoEncontradaPage />} />
      </Route>
    </Routes>
  )
}

export default function App() {
  return (
    <>
      <ServerWakingBanner />
      <Contenido />
    </>
  )
}