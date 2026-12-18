import { useEffect, useState } from 'react'
import { useLocation } from 'react-router-dom'

/** Confirma el guardado una sola vez: al recargar la página ya no aparece. */
export default function SavedNotice() {
  const { state } = useLocation()
  const [visible, setVisible] = useState(false)

  useEffect(() => {
    if (!state?.saved) return
    setVisible(true)
    window.history.replaceState({ ...window.history.state, usr: null }, '')
  }, [state])

  // La región existe vacía antes de rellenarse para que el lector de pantalla la anuncie.
  return <div role="status">{visible && <p className="notice">Guardado como borrador</p>}</div>
}
