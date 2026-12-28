import { useMutation, useQuery, useQueryClient, type QueryClient } from '@tanstack/react-query'
import { api } from '../lib/endpoints'
import type { EstadoPresupuesto, MovimientoRequest, PresupuestoRequest } from '../types/api'

// ---------- Lecturas ----------

export function usePersonas() {
  return useQuery({ queryKey: ['personas'], queryFn: () => api.personas.listar() })
}

export function usePresupuestos(estado: EstadoPresupuesto) {
  return useQuery({
    queryKey: ['presupuestos', estado],
    queryFn: () => api.presupuestos.listar(estado),
  })
}

export function usePresupuesto(id: number) {
  return useQuery({ queryKey: ['presupuesto', id], queryFn: () => api.presupuestos.obtener(id) })
}

export function useGastos(presupuestoId: number) {
  return useQuery({
    queryKey: ['gastos', presupuestoId],
    queryFn: () => api.gastos.listar(presupuestoId),
  })
}

export function useIngresos(presupuestoId: number) {
  return useQuery({
    queryKey: ['ingresos', presupuestoId],
    queryFn: () => api.ingresos.listar(presupuestoId),
  })
}

// ---------- Hojas ----------

// Se usa onSettled (no onSuccess) para que, aunque falle una operacion, los datos
// se vuelvan a pedir y la pantalla refleje lo que realmente hay en el servidor.
function invalidarHojas(qc: QueryClient) {
  return Promise.all([
    qc.invalidateQueries({ queryKey: ['presupuestos'] }),
    qc.invalidateQueries({ queryKey: ['presupuesto'] }),
  ])
}

export function useCrearPresupuesto() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (body: PresupuestoRequest) => api.presupuestos.crear(body),
    onSettled: () => invalidarHojas(qc),
  })
}

export function useArchivarPresupuesto() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (id: number) => api.presupuestos.archivar(id),
    onSettled: () => invalidarHojas(qc),
  })
}

export function useRestaurarPresupuesto() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (id: number) => api.presupuestos.restaurar(id),
    onSettled: () => invalidarHojas(qc),
  })
}

export function useEliminarPresupuestoDefinitivo() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (id: number) => api.presupuestos.eliminarDefinitivo(id),
    onSettled: () => invalidarHojas(qc),
  })
}

// ---------- Movimientos de una hoja (gastos, ingresos, undo/redo) ----------

interface EditarVars {
  id: number
  body: MovimientoRequest
}

interface EliminarVars {
  id: number
  personaId: number
}

// Cualquier cambio (o un undo/redo) puede alterar gastos, ingresos y el balance
function invalidarHoja(qc: QueryClient, presupuestoId: number) {
  return Promise.all([
    qc.invalidateQueries({ queryKey: ['gastos', presupuestoId] }),
    qc.invalidateQueries({ queryKey: ['ingresos', presupuestoId] }),
    qc.invalidateQueries({ queryKey: ['presupuesto', presupuestoId] }),
    qc.invalidateQueries({ queryKey: ['presupuestos'] }),
  ])
}

export function useMovimientos(presupuestoId: number) {
  const qc = useQueryClient()
  const refrescar = () => invalidarHoja(qc, presupuestoId)

  const crearGasto = useMutation({
    mutationFn: (body: MovimientoRequest) => api.gastos.crear(presupuestoId, body),
    onSettled: refrescar,
  })
  const editarGasto = useMutation({
    mutationFn: ({ id, body }: EditarVars) => api.gastos.editar(id, body),
    onSettled: refrescar,
  })
  const eliminarGasto = useMutation({
    mutationFn: ({ id, personaId }: EliminarVars) => api.gastos.eliminar(id, personaId),
    onSettled: refrescar,
  })

  const crearIngreso = useMutation({
    mutationFn: (body: MovimientoRequest) => api.ingresos.crear(presupuestoId, body),
    onSettled: refrescar,
  })
  const editarIngreso = useMutation({
    mutationFn: ({ id, body }: EditarVars) => api.ingresos.editar(id, body),
    onSettled: refrescar,
  })
  const eliminarIngreso = useMutation({
    mutationFn: ({ id, personaId }: EliminarVars) => api.ingresos.eliminar(id, personaId),
    onSettled: refrescar,
  })

  const deshacer = useMutation({
    mutationFn: (personaId: number) => api.historial.deshacer(presupuestoId, personaId),
    onSettled: refrescar,
  })
  const rehacer = useMutation({
    mutationFn: (personaId: number) => api.historial.rehacer(presupuestoId, personaId),
    onSettled: refrescar,
  })

  return {
    crearGasto,
    editarGasto,
    eliminarGasto,
    crearIngreso,
    editarIngreso,
    eliminarIngreso,
    deshacer,
    rehacer,
  }
}
