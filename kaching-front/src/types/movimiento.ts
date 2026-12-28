import type { Persona, TipoEntidad } from './api'

// Vista unificada de gastos e ingresos para mostrarlos en una sola lista
export interface Movimiento {
  clave: string // "GASTO-12": identifica el movimiento en la lista
  tipo: TipoEntidad
  id: number
  monto: number
  descripcion: string
  persona: Persona
  fecha: string
}
