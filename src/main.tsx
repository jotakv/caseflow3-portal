import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import App from './App'
import './theme.css'

// Power Pages sirve el documento en en-US; el contenido está en español.
document.documentElement.lang = 'es-ES'

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
