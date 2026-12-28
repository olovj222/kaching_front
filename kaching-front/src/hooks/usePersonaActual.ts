import { usePersonaId } from '../context/PersonaContext'
import type { Persona } from '../types/api'
import { usePersonas } from './queries'

// Solo se usa dentro de las pantallas protegidas por <App />, que ya garantiza
// que hay una persona elegida y valida.
export function usePersonaActual(): Persona {
  const { personaId } = usePersonaId()
  const { data } = usePersonas()
  const persona = data?.find((p) => p.id === personaId)
  if (!persona) throw new Error('usePersonaActual se usó sin una persona elegida')
  return persona
}
