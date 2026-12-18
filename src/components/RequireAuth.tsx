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
      <PageTitle>Inicia sesión para continuar</PageTitle>
      <p className="lead">Necesitas una sesión para presentar o consultar tus solicitudes.</p>
      <div className="actions">
        <LoginButton returnUrl={pathname} />
      </div>
    </>
  )
}
