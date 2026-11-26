import { useSyncExternalStore } from 'react'
import { serverStatus } from '../lib/serverStatus'

export default function ServerWakingBanner() {
  const lento = useSyncExternalStore(serverStatus.suscribir, serverStatus.estaLento)

  if (!lento) return null

  return (
    <div
      role="status"
      className="fixed inset-x-0 top-0 z-50 bg-amber-100 px-4 py-2 text-center text-sm text-amber-900 shadow"
    >
      El servidor está despertando… la primera vez puede tardar hasta un par de minutos.
    </div>
  )
}