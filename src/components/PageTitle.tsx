import { useEffect, useRef } from 'react'
import { useLocation } from 'react-router-dom'

/** Título de la página: actualiza la pestaña y recibe el foco al cambiar de ruta. */
export default function PageTitle({ children, hero = false }: { children: string; hero?: boolean }) {
  const ref = useRef<HTMLHeadingElement>(null)
  const { key } = useLocation()

  useEffect(() => {
    document.title = hero ? 'CaseFlow 3' : `${children} — CaseFlow 3`
  }, [children, hero])

  useEffect(() => {
    // "default" es la carga inicial: ahí no se mueve el foco.
    if (key !== 'default') ref.current?.focus()
  }, [key])

  return (
    <h1 ref={ref} tabIndex={-1} className={hero ? 'hero-title' : 'page-title'}>
      {children}
    </h1>
  )
}
