import { serverStatus } from './serverStatus'
import type { ProblemDetail } from '../types/api'

const BASE_URL = (import.meta.env.VITE_API_URL ?? 'http://localhost:8080').replace(/\/$/, '')

// Generoso a proposito: el arranque en frio de Render + Spring puede tardar 1-2 minutos
const TIMEOUT_MS = 120_000
// Pasado este tiempo se muestra el aviso "el servidor esta despertando"
const LENTA_DESPUES_MS = 4_000

// Campos declarados a mano (sin "parameter properties") por la opcion
// erasableSyntaxOnly del template de Vite.
export class ApiError extends Error {
  status: number
  errores?: Record<string, string>

  constructor(status: number, message: string, errores?: Record<string, string>) {
    super(message)
    this.name = 'ApiError'
    this.status = status
    this.errores = errores
  }
}

function mensajePorEstado(status: number): string {
  if (status === 404) return 'No se encontró lo que buscabas.'
  if (status === 409) return 'La operación no se pudo completar por el estado actual de los datos.'
  if (status >= 500) return 'El servidor tuvo un problema. Intenta de nuevo en un momento.'
  return 'La solicitud no es válida.'
}

async function leerError(response: Response): Promise<ApiError> {
  try {
    const problema = (await response.json()) as Partial<ProblemDetail>
    return new ApiError(
      response.status,
      problema.detail ?? mensajePorEstado(response.status),
      problema.errores,
    )
  } catch {
    // Respuesta que no es JSON (por ejemplo un 502 del proxy mientras despierta el servidor)
    return new ApiError(response.status, mensajePorEstado(response.status))
  }
}

interface RequestOptions {
  method?: 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE'
  body?: unknown
}

export async function request<T>(
  path: string,
  { method = 'GET', body }: RequestOptions = {},
): Promise<T> {
  const controller = new AbortController()
  const timeoutId = setTimeout(() => controller.abort(), TIMEOUT_MS)

  let marcadaLenta = false
  const lentaId = setTimeout(() => {
    marcadaLenta = true
    serverStatus.inicioLenta()
  }, LENTA_DESPUES_MS)

  try {
    const response = await fetch(`${BASE_URL}${path}`, {
      method,
      headers: body !== undefined ? { 'Content-Type': 'application/json' } : undefined,
      body: body !== undefined ? JSON.stringify(body) : undefined,
      signal: controller.signal,
    })

    if (!response.ok) throw await leerError(response)
    if (response.status === 204) return undefined as T
    return (await response.json()) as T
  } catch (error) {
    if (error instanceof ApiError) throw error
    if (error instanceof DOMException && error.name === 'AbortError') {
      throw new ApiError(0, 'El servidor tardó demasiado en responder. Intenta de nuevo.')
    }
    console.error('[api] falló la petición a', path, error)
    throw new ApiError(0, 'No se pudo conectar con el servidor. Revisa tu conexión.')
  } finally {
    clearTimeout(timeoutId)
    clearTimeout(lentaId)
    if (marcadaLenta) serverStatus.finLenta()
  }
}