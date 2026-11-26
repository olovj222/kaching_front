import { useQuery } from '@tanstack/react-query'
import { api } from './lib/endpoints'
import ServerWakingBanner from './components/ServerWakingBanner'

// Pantalla temporal para verificar la conexion con el backend (URL, CORS, datos).
// La reemplazamos por las pantallas reales en el siguiente paso.
export default function App() {
  const { data, error, isPending } = useQuery({
    queryKey: ['personas'],
    queryFn: () => api.personas.listar(),
  })

  return (
    <main className="mx-auto max-w-md p-6">
      <ServerWakingBanner />
      <h1 className="text-2xl font-bold">Kaching</h1>

      {isPending && <p className="mt-4 text-gray-500">Conectando con el servidor…</p>}
      {error && <p className="mt-4 text-red-600">{error.message}</p>}

      {data && (
        <>
          <p className="mt-4 text-green-700">Conexión OK. Personas encontradas:</p>
          <ul className="mt-2 list-disc pl-6">
            {data.map((persona) => (
              <li key={persona.id}>{persona.nombre}</li>
            ))}
          </ul>
        </>
      )}
    </main>
  )
}
