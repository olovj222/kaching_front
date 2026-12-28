import { mensajeDeError } from '../lib/errors'

// Acepta un texto ya armado o cualquier error (se convierte con mensajeDeError)
export default function ErrorMensaje({ error }: { error: unknown }) {
  const texto = typeof error === 'string' ? error : mensajeDeError(error)

  return (
    <p role="alert" className="mt-3 rounded-xl bg-red-50 px-3 py-2 text-sm text-red-700">
      {texto}
    </p>
  )
}
