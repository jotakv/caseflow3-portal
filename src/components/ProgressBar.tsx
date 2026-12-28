import { useSyncExternalStore } from 'react'
import { isLoadingVisible, subscribeLoading } from '../services/loadingTracker'

/** Barra superior mientras hay llamadas en curso. Sin aria-valuenow: el avance es indeterminado. */
export default function ProgressBar() {
  const visible = useSyncExternalStore(subscribeLoading, isLoadingVisible)

  // Siempre está en la página para poder desvanecerse; inactiva, se oculta a los lectores.
  return (
    <div
      className={visible ? 'cf-progress is-active' : 'cf-progress'}
      role="progressbar"
      aria-label="Loading"
      aria-hidden={!visible}
    />
  )
}
