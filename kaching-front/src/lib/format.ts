import type { Frecuencia } from '../types/api'

const clp = new Intl.NumberFormat('es-CL', {
  style: 'currency',
  currency: 'CLP',
  maximumFractionDigits: 0,
})

export function formatCLP(monto: number): string {
  return clp.format(monto)
}

const fecha = new Intl.DateTimeFormat('es-CL', {
  day: 'numeric',
  month: 'short',
  hour: '2-digit',
  minute: '2-digit',
})

// El backend envia fechas sin zona horaria ("2026-10-29T15:30:00.123456"), en hora de Chile.
// Se recortan los decimales a milisegundos porque Safari (iPhone) no parsea mas de 3 digitos.
export function formatFecha(iso: string): string {
  const d = new Date(iso.replace(/(\.\d{3})\d+/, '$1'))
  return Number.isNaN(d.getTime()) ? '' : fecha.format(d)
}

export const FRECUENCIA_LABEL: Record<Frecuencia, string> = {
  SEMANAL: 'Semanal',
  QUINCENAL: 'Quincenal',
  MENSUAL: 'Mensual',
  UNICO: 'Único',
}