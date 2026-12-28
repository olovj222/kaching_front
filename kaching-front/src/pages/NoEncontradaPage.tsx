import { Link } from 'react-router'

export default function NoEncontradaPage() {
  return (
    <div className="py-10 text-center">
      <p className="text-stone-600">Esa página no existe.</p>
      <Link to="/" className="mt-2 inline-block text-sm text-emerald-700 underline">
        Volver a mis hojas
      </Link>
    </div>
  )
}
