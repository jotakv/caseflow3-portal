import { Link } from 'react-router-dom'
import PageTitle from '../components/PageTitle'

export default function NotFound() {
  return (
    <>
      <PageTitle>Page not found</PageTitle>
      <div className="actions">
        <Link to="/" className="button">
          Back to home
        </Link>
      </div>
    </>
  )
}
