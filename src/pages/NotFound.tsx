import { Link } from 'react-router-dom'
import PageTitle from '../components/PageTitle'

export default function NotFound() {
  return (
    <>
      <PageTitle>Página no encontrada</PageTitle>
      <div className="actions">
        <Link to="/" className="button">
          Volver al inicio
        </Link>
      </div>
    </>
  )
}
