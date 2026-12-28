import { Link } from 'react-router-dom'
import PageTitle from '../components/PageTitle'

const STEPS = ['Submit your request', 'We review it', 'Check the outcome']

export default function Home() {
  return (
    <>
      <PageTitle hero>Your requests, all in one place</PageTitle>
      <p className="lead">A simple portal to submit requests and check their status.</p>
      <div className="actions">
        <Link to="/nueva-solicitud" className="button">
          New request
        </Link>
        <Link to="/mis-solicitudes" className="button button-secondary">
          My requests
        </Link>
      </div>

      <ol className="steps">
        {STEPS.map((step, index) => (
          <li key={step}>
            <span className="step-number" aria-hidden="true">
              {index + 1}
            </span>
            <span className="step-text">{step}</span>
          </li>
        ))}
      </ol>
    </>
  )
}
