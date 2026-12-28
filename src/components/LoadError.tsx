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
          ? 'Your session has expired. Please sign in again.'
          : status === 403
            ? 'Your account does not have access to requests. Ask for access to be enabled.'
            : message}
      </p>
      <div className="actions">
        {status === 401 ? (
          <LoginButton returnUrl={pathname} />
        ) : (
          <button type="button" className="button button-secondary" onClick={onRetry}>
            Try again
          </button>
        )}
      </div>
    </div>
  )
}
