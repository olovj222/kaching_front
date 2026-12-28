import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { BrowserRouter } from 'react-router'
import './index.css'
import App from './App'
import { PersonaProvider } from './context/PersonaContext'
import { ApiError } from './lib/api'

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      // Decision del proyecto: los datos se actualizan al abrir la app o al refrescar a mano,
      // no al cambiar de pestana ni por polling.
      refetchOnWindowFocus: false,
      refetchOnReconnect: false,
      // Navegar entre pantallas dentro de 30 s reutiliza lo ya cargado (el backend puede ser lento)
      staleTime: 30_000,
      // Reintenta fallos de red o del servidor, pero no errores 4xx (no se arreglan reintentando)
      retry: (intentos, error) => {
        const errorDelCliente =
          error instanceof ApiError && error.status >= 400 && error.status < 500
        return !errorDelCliente && intentos < 2
      },
    },
    // Una mutacion repetida podria duplicar un gasto: nunca se reintenta sola
    mutations: { retry: false },
  },
})

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <QueryClientProvider client={queryClient}>
      <PersonaProvider>
        <BrowserRouter>
          <App />
        </BrowserRouter>
      </PersonaProvider>
    </QueryClientProvider>
  </StrictMode>,
)