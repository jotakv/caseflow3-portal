import { Link, NavLink, Outlet, useLocation } from 'react-router-dom'
import { getCurrentUser, getDisplayName, logout } from '../services/authService'
import LoginButton from './LoginButton'

export default function Layout() {
  const user = getCurrentUser()
  const { pathname } = useLocation()

  return (
    <>
      <header className="site-header">
        <div className="container header-row">
          <Link to="/" className="site-name">
            CaseFlow 3
          </Link>
          {user ? (
            <>
              <nav className="site-nav" aria-label="Principal">
                <NavLink to="/nueva-solicitud">Nueva solicitud</NavLink>
                <NavLink to="/mis-solicitudes">Mis solicitudes</NavLink>
              </nav>
              <div className="session">
                <span className="user-name" dir="auto">
                  {getDisplayName(user)}
                </span>
                <button type="button" className="button button-secondary" onClick={logout}>
                  Cerrar sesión
                </button>
              </div>
            </>
          ) : (
            // En una página protegida el botón ya aparece en el contenido.
            pathname === '/' && <LoginButton returnUrl="/" />
          )}
        </div>
      </header>

      <main className="container">
        <Outlet />
      </main>

      <footer className="site-footer">
        <p className="container">CaseFlow 3</p>
      </footer>
    </>
  )
}
