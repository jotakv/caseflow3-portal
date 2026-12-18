import { Link } from 'react-router-dom'
import PageTitle from '../components/PageTitle'

const STEPS = ['Presenta tu solicitud', 'La revisamos', 'Consulta el resultado']

export default function Home() {
  return (
    <>
      <PageTitle hero>Tus solicitudes, en un solo lugar</PageTitle>
      <p className="lead">Un portal sencillo para presentar solicitudes y consultar su estado.</p>
      <div className="actions">
        <Link to="/nueva-solicitud" className="button">
          Nueva solicitud
        </Link>
        <Link to="/mis-solicitudes" className="button button-secondary">
          Mis solicitudes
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
