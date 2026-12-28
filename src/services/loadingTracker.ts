// Cuenta las operaciones en curso para la barra de progreso. Cada servicio avisa de las suyas:
// no se intercepta window.fetch.

/** Las respuestas más rápidas que esto no llegan a mostrar la barra. */
const SHOW_DELAY_MS = 120

let active = 0
let visible = false
let timer: number | undefined
const listeners = new Set<() => void>()

function setVisible(value: boolean) {
  if (visible === value) return
  visible = value
  listeners.forEach((listener) => listener())
}

/** Anota una operación y devuelve la función que la da por terminada (repetirla no hace nada). */
export function beginLoading(): () => void {
  if (active++ === 0) timer = window.setTimeout(() => setVisible(true), SHOW_DELAY_MS)
  let ended = false
  return () => {
    if (ended) return
    ended = true
    if (--active === 0) {
      window.clearTimeout(timer)
      setVisible(false)
    }
  }
}

export async function trackLoading<T>(operation: () => Promise<T>): Promise<T> {
  const end = beginLoading()
  try {
    return await operation()
  } finally {
    end()
  }
}

// Con esta forma los usa useSyncExternalStore.
export function subscribeLoading(listener: () => void): () => void {
  listeners.add(listener)
  return () => listeners.delete(listener)
}

export function isLoadingVisible(): boolean {
  return visible
}
