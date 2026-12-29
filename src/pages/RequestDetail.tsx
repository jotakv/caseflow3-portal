import { Link, useParams } from 'react-router-dom'
import DateTime from '../components/DateTime'
import LoadError from '../components/LoadError'
import PageTitle from '../components/PageTitle'
import ResolutionDetails from '../components/ResolutionDetails'
import SavedNotice from '../components/SavedNotice'
import { useLoad } from '../hooks/useLoad'
import { getRequest } from '../services/requestService'
import { getDecisionLabel, getResolutionForRequest, type Resolution } from '../services/resolutionService'
import { getStatusLabel } from '../services/requestStatus'

export default function RequestDetail() {
  const { id = '' } = useParams()
  const { state, retry } = useLoad(() => getRequest(id), [id])
  const request = state.status === 'ready' ? state.data : undefined
  // Solo se busca la resolución de una solicitud que la persona puede ver.
  const decision = useLoad<Resolution | null>(
    () => (request ? getResolutionForRequest(request.id) : Promise.resolve(null)),
    [request?.id],
  )
  const resolution = decision.state.status === 'ready' ? decision.state.data : null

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
              <span className="status">
                {resolution ? getDecisionLabel(resolution.decision) : getStatusLabel(request.status)}
              </span>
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

      {request && (
        <section aria-labelledby="decision-heading">
          <h2 id="decision-heading" className="section-title">
            Decision
          </h2>
          {decision.state.status === 'loading' && (
            <p className="panel" role="status">
              Loading the decision…
            </p>
          )}
          {decision.state.status === 'error' && (
            <LoadError
              error={decision.state.error}
              message="We couldn't load the decision."
              onRetry={decision.retry}
            />
          )}
          {decision.state.status === 'ready' && !resolution && (
            <p className="panel">There is no decision on this request yet. We'll let you know when it is published.</p>
          )}
          {resolution && <ResolutionDetails resolution={resolution} />}
        </section>
      )}

      <div className="actions">
        <Link to="/mis-solicitudes" className="button button-secondary">
          Back to My requests
        </Link>
      </div>
    </>
  )
}
