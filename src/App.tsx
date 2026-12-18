const SITE_NAME = 'CaseFlow 3'
const STEPS = ['Presenta tu solicitud', 'La revisamos', 'Consulta el resultado']

export default function App() {
  return (
    <>
      <header className="site-header">
        <p className="container site-name">{SITE_NAME}</p>
      </header>

      <main className="container">
        <h1>Tus solicitudes, en un solo lugar</h1>
        <p className="lead">
          Un portal sencillo para presentar solicitudes y consultar su estado.
        </p>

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

        <p className="notice">
          Próximamente podrás iniciar sesión y presentar tu solicitud.
        </p>
      </main>

      <footer className="site-footer">
        <p className="container">{SITE_NAME}</p>
      </footer>
    </>
  )
}
