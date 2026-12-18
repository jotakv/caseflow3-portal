import { Link, useParams } from 'react-router-dom'
import DateTime from '../components/DateTime'
import LoadError from '../components/LoadError'
import PageTitle from '../components/PageTitle'
import SavedNotice from '../components/SavedNotice'
import { useLoad } from '../hooks/useLoad'
import { getRequest } from '../services/requestService'
import { getStatusLabel } from '../services/requestStatus'

export default function RequestDetail() {
  const { id = '' } = useParams()
  const { state, retry } = useLoad(() => getRequest(id), [id])
  const request = state.status === 'ready' ? state.data : undefined

  return (
    <>
      <PageTitle>
        {request === null ? 'Solicitud no disponible' : 'Detalle de la solicitud'}
      </PageTitle>
      <SavedNotice />

      {state.status === 'loading' && (
        <p className="panel" role="status">
          Cargando la solicitud…
        </p>
      )}
      {state.status === 'error' && (
        <LoadError
          error={state.error}
          message="No se ha podido cargar la solicitud."
          onRetry={retry}
        />
      )}
      {request === null && (
        <p className="lead" role="alert">
          Comprueba el enlace o busca la solicitud en tu listado.
        </p>
      )}
      {request && (
        <dl className="details">
          <div>
            <dt>Referencia</dt>
            <dd>{request.number ?? '—'}</dd>
          </div>
          <div>
            <dt>Estado</dt>
            <dd>
              <span className="status">{getStatusLabel(request.status)}</span>
            </dd>
          </div>
          <div className="wide">
            <dt>Asunto</dt>
            <dd dir="auto">{request.subject}</dd>
          </div>
          <div className="wide">
            <dt>Tipo</dt>
            <dd>{request.type ?? '—'}</dd>
          </div>
          <div>
            <dt>Fecha de envío</dt>
            <dd>
              <DateTime value={request.submittedOn} />
            </dd>
          </div>
          <div>
            <dt>Última actualización</dt>
            <dd>
              <DateTime value={request.lastChangedOn} />
            </dd>
          </div>
          <div className="wide">
            <dt>Descripción</dt>
            <dd className="description" dir="auto">
              {request.description ?? '—'}
            </dd>
          </div>
        </dl>
      )}

      <div className="actions">
        <Link to="/mis-solicitudes" className="button button-secondary">
          Volver a Mis solicitudes
        </Link>
      </div>
    </>
  )
}
