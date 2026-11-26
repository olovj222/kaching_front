// Tipos que reflejan los DTOs del backend (Spring Boot).
// Se usan uniones de strings en vez de "enum": es lo habitual en TypeScript y
// funciona con la opcion erasableSyntaxOnly del template de Vite.

export type Frecuencia = 'SEMANAL' | 'QUINCENAL' | 'MENSUAL' | 'UNICO'
export type EstadoPresupuesto = 'ACTIVO' | 'ARCHIVADO' | 'ELIMINADO'
export type TipoEntidad = 'GASTO' | 'INGRESO'
export type TipoAccion = 'CREAR' | 'EDITAR' | 'ELIMINAR'

export interface Persona {
  id: number
  nombre: string
  activo: boolean
}

export interface Presupuesto {
  id: number
  nombre: string
  montoInicial: number
  frecuencia: Frecuencia
  montoRecurrente: number | null
  fechaCreacion: string
  estado: EstadoPresupuesto
  balanceActual: number
}

export interface Gasto {
  id: number
  presupuestoId: number
  monto: number
  descripcion: string
  persona: Persona
  fechaGasto: string
}

export interface Ingreso {
  id: number
  presupuestoId: number
  monto: number
  descripcion: string
  persona: Persona
  fechaIngreso: string
}

export interface UndoRedoResponse {
  tipoEntidad: TipoEntidad
  entidadId: number
  accionOriginal: TipoAccion
  // Efecto neto: "ELIMINADO", "RESTAURADO" o "EDITADO"
  resultado: string
  presupuestoActualizado: Presupuesto
}

// ---------- Requests ----------

export interface PersonaRequest {
  nombre: string
}

export interface PresupuestoRequest {
  nombre: string
  montoInicial: number
  frecuencia: Frecuencia
  montoRecurrente: number | null
}

// personaId = quien hace la accion (crear o editar)
export interface MovimientoRequest {
  monto: number
  descripcion: string
  personaId: number
}

// Formato de error del backend (ProblemDetail, RFC 9457)
export interface ProblemDetail {
  status: number
  title?: string
  detail?: string
  // Solo en errores de validacion (400): campo -> mensaje
  errores?: Record<string, string>
}