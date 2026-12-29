import { useEffect, useState } from 'react'
import { Link, NavLink, Outlet, useLocation } from 'react-router-dom'
import { getCurrentUser, getDisplayName, logout } from '../services/authService'
import LoginButton from './LoginButton'
import ProgressBar from './ProgressBar'

export default function Layout() {
  const user = getCurrentUser()
  const { pathname } = useLocation()
  const [scrolled, setScrolled] = useState(false)

  useEffect(() => {
    const update = () => setScrolled(window.scrollY > 4)
    update()
    window.addEventListener('scroll', update, { passive: true })
    return () => window.removeEventListener('scroll', update)
  }, [])

  return (
    <>
      <ProgressBar />
      <header className={scrolled ? 'site-header is-scrolled' : 'site-header'}>
        <div className="container header-row">
          <Link to="/" className="site-name">
            CaseFlow 3
          </Link>
          {user ? (
            <>
              <nav className="site-nav" aria-label="Main">
                <NavLink to="/nueva-solicitud">New request</NavLink>
                <NavLink to="/mis-solicitudes">My requests</NavLink>
                <NavLink to="/resoluciones">Resolved requests</NavLink>
              </nav>
              <div className="session">
                <span className="user-name" dir="auto">
                  {getDisplayName(user)}
                </span>
                <button type="button" className="button button-secondary" onClick={logout}>
                  Sign out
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
