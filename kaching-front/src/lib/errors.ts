import { ApiError } from './api'

// Convierte cualquier error en un texto para mostrar. Si el backend detallo campos
// invalidos (400), los agrega al mensaje.
export function mensajeDeError(error: unknown): string {
  if (error instanceof ApiError) {
    const detalles = error.errores ? Object.values(error.errores) : []
    return detalles.length > 0 ? `${error.message}: ${detalles.join(', ')}` : error.message
  }
  return 'Ocurrió un error inesperado.'
}
