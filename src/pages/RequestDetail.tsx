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
        {request === null ? 'Request not available' : 'Request details'}
      </PageTitle>
      <SavedNotice />

      {state.status === 'loading' && (
        <p className="panel" role="status">
          Loading the request…
        </p>
      )}
      {state.status === 'error' && (
        <LoadError
          error={state.error}
          message="We couldn't load the request."
          onRetry={retry}
        />
      )}
      {request === null && (
        <p className="lead" role="alert">
          Check the link or find the request in your list.
        </p>
      )}
      {request && (
        <dl className="details">
          <div>
            <dt>Reference</dt>
            <dd>{request.number ?? '—'}</dd>
          </div>
          <div>
            <dt>Status</dt>
            <dd>
              <span className="status">{getStatusLabel(request.status)}</span>
            </dd>
          </div>
          <div className="wide">
            <dt>Subject</dt>
            <dd dir="auto">{request.subject}</dd>
          </div>
          <div className="wide">
            <dt>Type</dt>
            <dd>{request.type ?? '—'}</dd>
          </div>
          <div>
            <dt>Submitted on</dt>
            <dd>
              <DateTime value={request.submittedOn} />
            </dd>
          </div>
          <div>
            <dt>Last updated</dt>
            <dd>
              <DateTime value={request.lastChangedOn} />
            </dd>
          </div>
          <div className="wide">
            <dt>Description</dt>
            <dd className="description" dir="auto">
              {request.description ?? '—'}
            </dd>
          </div>
        </dl>
      )}

      <div className="actions">
        <Link to="/mis-solicitudes" className="button button-secondary">
          Back to My requests
        </Link>
      </div>
    </>
  )
}
