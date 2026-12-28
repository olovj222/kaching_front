import type { Frecuencia } from '../types/api'

const clp = new Intl.NumberFormat('es-CL', {
  style: 'currency',
  currency: 'CLP',
  maximumFractionDigits: 0,
})

export function formatCLP(monto: number): string {
  return clp.format(monto)
}

// Convierte lo que escribe el usuario ("25.000", "$ 25000") en un entero. Vacio -> null.
export function parseMonto(texto: string): number | null {
  const digitos = texto.replace(/\D/g, '')
  return digitos ? Number(digitos) : null
}

// El backend envia fechas sin zona horaria ("2026-10-29T15:30:00.123456"), en hora de Chile.
// Se recortan los decimales a milisegundos porque Safari (iPhone) no parsea mas de 3 digitos.
export function timestamp(iso: string): number {
  return new Date(iso.replace(/(\.\d{3})\d+/, '$1')).getTime()
}

const fecha = new Intl.DateTimeFormat('es-CL', {
  day: 'numeric',
  month: 'short',
  hour: '2-digit',
  minute: '2-digit',
})

export function formatFecha(iso: string): string {
  const ms = timestamp(iso)
  return Number.isNaN(ms) ? '' : fecha.format(ms)
}

export const FRECUENCIA_LABEL: Record<Frecuencia, string> = {
  SEMANAL: 'Semanal',
  QUINCENAL: 'Quincenal',
  MENSUAL: 'Mensual',
  UNICO: 'Único',
}

export const FRECUENCIAS: Frecuencia[] = ['UNICO', 'SEMANAL', 'QUINCENAL', 'MENSUAL']