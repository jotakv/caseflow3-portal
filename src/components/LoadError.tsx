import { useLocation } from 'react-router-dom'
import { ApiError } from '../services/webApi'
import LoginButton from './LoginButton'

interface Props {
  error: unknown
  message: string
  onRetry: () => void
}

export default function LoadError({ error, message, onRetry }: Props) {
  const { pathname } = useLocation()
  const status = error instanceof ApiError ? error.status : undefined

  return (
    <div className="panel">
      <p role="alert">
        {status === 401
          ? 'Tu sesión ha caducado. Vuelve a iniciar sesión.'
          : status === 403
            ? 'Tu cuenta no tiene acceso a las solicitudes. Pide que te lo activen.'
            : message}
      </p>
      <div className="actions">
        {status === 401 ? (
          <LoginButton returnUrl={pathname} />
        ) : (
          <button type="button" className="button button-secondary" onClick={onRetry}>
            Reintentar
          </button>
        )}
      </div>
    </div>
  )
}
