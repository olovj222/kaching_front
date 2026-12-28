import { usePersonaId } from '../context/PersonaContext'
import type { Persona } from '../types/api'

export default function PersonaPicker({ personas }: { personas: Persona[] }) {
  const { elegir } = usePersonaId()

  return (
    <main className="mx-auto flex min-h-dvh max-w-md flex-col justify-center gap-6 p-6">
      <header className="text-center">
        <h1 className="text-3xl font-bold text-emerald-700">Kaching</h1>
        <p className="mt-2 text-stone-600">¿Quién eres?</p>
      </header>

      {personas.length === 0 ? (
        <p className="text-center text-stone-500">
          Todavía no hay personas registradas. Agrégalas en la tabla persona de la base de datos.
        </p>
      ) : (
        <ul className="space-y-3">
          {personas.map((persona) => (
            <li key={persona.id}>
              <button
                type="button"
                onClick={() => elegir(persona.id)}
                className="w-full rounded-2xl bg-white px-5 py-4 text-left text-lg font-medium shadow-sm ring-1 ring-stone-200 hover:ring-emerald-400 active:bg-emerald-50"
              >
                {persona.nombre}
              </button>
            </li>
          ))}
        </ul>
      )}
    </main>
  )
}
