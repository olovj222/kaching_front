import { request } from './api'
import type {
  EstadoPresupuesto,
  Gasto,
  Ingreso,
  MovimientoRequest,
  Persona,
  PersonaRequest,
  Presupuesto,
  PresupuestoRequest,
  UndoRedoResponse,
} from '../types/api'

// Una funcion por endpoint del backend. Los hooks de TanStack Query las usan.
export const api = {
  personas: {
    listar: () => request<Persona[]>('/personas'),
    crear: (body: PersonaRequest) => request<Persona>('/personas', { method: 'POST', body }),
  },

  presupuestos: {
    listar: (estado: EstadoPresupuesto = 'ACTIVO') =>
      request<Presupuesto[]>(`/presupuestos?estado=${estado}`),
    obtener: (id: number) => request<Presupuesto>(`/presupuestos/${id}`),
    crear: (body: PresupuestoRequest) =>
      request<Presupuesto>('/presupuestos', { method: 'POST', body }),
    editar: (id: number, body: PresupuestoRequest) =>
      request<Presupuesto>(`/presupuestos/${id}`, { method: 'PUT', body }),
    archivar: (id: number) =>
      request<Presupuesto>(`/presupuestos/${id}/archivar`, { method: 'PATCH' }),
    restaurar: (id: number) =>
      request<Presupuesto>(`/presupuestos/${id}/restaurar`, { method: 'PATCH' }),
    eliminarDefinitivo: (id: number) =>
      request<void>(`/presupuestos/${id}`, { method: 'DELETE' }),
  },

  gastos: {
    listar: (presupuestoId: number) =>
      request<Gasto[]>(`/presupuestos/${presupuestoId}/gastos`),
    crear: (presupuestoId: number, body: MovimientoRequest) =>
      request<Gasto>(`/presupuestos/${presupuestoId}/gastos`, { method: 'POST', body }),
    editar: (id: number, body: MovimientoRequest) =>
      request<Gasto>(`/gastos/${id}`, { method: 'PUT', body }),
    eliminar: (id: number, personaId: number) =>
      request<void>(`/gastos/${id}?personaId=${personaId}`, { method: 'DELETE' }),
  },

  ingresos: {
    listar: (presupuestoId: number) =>
      request<Ingreso[]>(`/presupuestos/${presupuestoId}/ingresos`),
    crear: (presupuestoId: number, body: MovimientoRequest) =>
      request<Ingreso>(`/presupuestos/${presupuestoId}/ingresos`, { method: 'POST', body }),
    editar: (id: number, body: MovimientoRequest) =>
      request<Ingreso>(`/ingresos/${id}`, { method: 'PUT', body }),
    eliminar: (id: number, personaId: number) =>
      request<void>(`/ingresos/${id}?personaId=${personaId}`, { method: 'DELETE' }),
  },

  historial: {
    deshacer: (presupuestoId: number, personaId: number) =>
      request<UndoRedoResponse>(`/presupuestos/${presupuestoId}/undo?personaId=${personaId}`, {
        method: 'POST',
      }),
    rehacer: (presupuestoId: number, personaId: number) =>
      request<UndoRedoResponse>(`/presupuestos/${presupuestoId}/redo?personaId=${personaId}`, {
        method: 'POST',
      }),
  },
}