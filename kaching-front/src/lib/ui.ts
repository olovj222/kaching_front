// Clases de Tailwind compartidas por botones e inputs.
// text-base (16 px) en los inputs evita que iPhone haga zoom al enfocarlos.

export const btnPrimario =
  'rounded-xl bg-emerald-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-emerald-700 active:bg-emerald-800 disabled:cursor-not-allowed disabled:opacity-50'

export const btnSecundario =
  'rounded-xl border border-stone-300 bg-white px-4 py-2.5 text-sm font-medium text-stone-700 hover:bg-stone-100 active:bg-stone-200 disabled:cursor-not-allowed disabled:opacity-50'

export const inputClase =
  'w-full rounded-xl border border-stone-300 bg-white px-3 py-2.5 text-base text-stone-900 placeholder:text-stone-400 focus:border-emerald-500 focus:outline-none focus:ring-2 focus:ring-emerald-200'

// Acciones destructivas o que mandan algo a la papelera: rojo con letras blancas
export const btnPeligro =
  'inline-block rounded-xl bg-red-600 px-4 py-2.5 text-center text-sm font-semibold text-white shadow-sm hover:bg-red-700 active:bg-red-800 disabled:cursor-not-allowed disabled:opacity-50'