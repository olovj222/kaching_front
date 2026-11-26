import { createContext, useCallback, useContext, useMemo, useState, type ReactNode } from 'react'

// Sin login: cada persona elige su nombre una vez y queda guardado en este navegador.
// Es solo una preferencia local, no una sesion de verdad.
const STORAGE_KEY = 'kaching.personaId'

interface PersonaContextValue {
  personaId: number | null
  elegir: (id: number) => void
  cambiar: () => void
}

const PersonaContext = createContext<PersonaContextValue | null>(null)

function leerGuardado(): number | null {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    const id = raw ? Number(raw) : NaN
    return Number.isInteger(id) ? id : null
  } catch {
    return null // localStorage bloqueado (modo privado, etc.)
  }
}

export function PersonaProvider({ children }: { children: ReactNode }) {
  const [personaId, setPersonaId] = useState<number | null>(leerGuardado)

  const elegir = useCallback((id: number) => {
    try {
      localStorage.setItem(STORAGE_KEY, String(id))
    } catch {
      /* si no se puede guardar, igual funciona durante esta sesion */
    }
    setPersonaId(id)
  }, [])

  const cambiar = useCallback(() => {
    try {
      localStorage.removeItem(STORAGE_KEY)
    } catch {
      /* ignorar */
    }
    setPersonaId(null)
  }, [])

  const value = useMemo(() => ({ personaId, elegir, cambiar }), [personaId, elegir, cambiar])

  return <PersonaContext.Provider value={value}>{children}</PersonaContext.Provider>
}

export function usePersonaId(): PersonaContextValue {
  const ctx = useContext(PersonaContext)
  if (!ctx) throw new Error('usePersonaId debe usarse dentro de <PersonaProvider>')
  return ctx
}
