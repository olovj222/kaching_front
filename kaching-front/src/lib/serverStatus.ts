// Estado global "el servidor esta tardando". Sirve para avisar al usuario cuando
// Render despierta el backend (el plan gratuito lo duerme tras 15 min sin trafico).

type Listener = () => void

let peticionesLentas = 0
const listeners = new Set<Listener>()

function emitir() {
  listeners.forEach((listener) => listener())
}

export const serverStatus = {
  inicioLenta() {
    peticionesLentas += 1
    emitir()
  },
  finLenta() {
    peticionesLentas = Math.max(0, peticionesLentas - 1)
    emitir()
  },
  // Contrato de useSyncExternalStore: suscribir devuelve la funcion para cancelar
  suscribir(listener: Listener) {
    listeners.add(listener)
    return () => {
      listeners.delete(listener)
    }
  },
  estaLento() {
    return peticionesLentas > 0
  },
}