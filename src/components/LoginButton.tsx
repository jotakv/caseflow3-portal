import { useEffect, useState } from 'react'
import { login } from '../services/authService'

export default function LoginButton({ returnUrl }: { returnUrl: string }) {
  const [busy, setBusy] = useState(false)
  const [failed, setFailed] = useState(false)

  // Si se vuelve atrás desde Microsoft, el navegador puede restaurar la página tal como estaba.
  useEffect(() => {
    const reset = () => setBusy(false)
    window.addEventListener('pageshow', reset)
    return () => window.removeEventListener('pageshow', reset)
  }, [])

  async function handleClick() {
    setBusy(true)
    setFailed(false)
    try {
      await login(returnUrl)
    } catch {
      setFailed(true)
      setBusy(false)
    }
  }

  return (
    <div className="login">
      <button type="button" className="button" onClick={handleClick} disabled={busy}>
        {busy ? 'Abriendo…' : 'Iniciar sesión'}
      </button>
      {failed && (
        <p className="error-text" role="alert">
          No se ha podido abrir el inicio de sesión. Inténtalo de nuevo.
        </p>
      )}
    </div>
  )
}
