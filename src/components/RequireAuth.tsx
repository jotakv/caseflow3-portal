import { Outlet, useLocation } from 'react-router-dom'
import { getCurrentUser } from '../services/authService'
import LoginButton from './LoginButton'
import PageTitle from './PageTitle'

/** Pide iniciar sesión antes de mostrar la página. No sustituye a los Table Permissions. */
export default function RequireAuth() {
  const { pathname } = useLocation()
  if (getCurrentUser()) return <Outlet />

  return (
    <>
      <PageTitle>Sign in to continue</PageTitle>
      <p className="lead">You need to sign in to submit or view your requests.</p>
      <div className="actions">
        <LoginButton returnUrl={pathname} />
      </div>
    </>
  )
}
