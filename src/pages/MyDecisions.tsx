import { useState } from 'react'
import { Link } from 'react-router-dom'
import DateTime from '../components/DateTime'
import LoadError from '../components/LoadError'
import PageTitle from '../components/PageTitle'
import { useLoad } from '../hooks/useLoad'
import { getDecisionLabel, listResolutions, type Resolution } from '../services/resolutionService'

const HEADINGS = ['Reference', 'Subject', 'Decision', 'Published on']

/** Solicitudes resueltas: se listan a partir de la resolución publicada, no del estado (G-06). */
export default function MyDecisions() {
  const [cursors, setCursors] = useState<string[]>([])
  const { state, retry } = useLoad(() => listResolutions(cursors[cursors.length - 1]), [cursors])

  const page = cursors.length + 1
  const next = state.status === 'ready' ? state.data.next : undefined
  const canGoBack = state.status !== 'loading' && page > 1
  const isEmpty = state.status === 'ready' && state.data.items.length === 0

  return (
    <>
      <PageTitle>Resolved requests</PageTitle>
      <p className="lead">The final decision on each of your requests, as it was officially published.</p>

      {state.status === 'loading' && (
        <p className="panel" role="status">
          Loading your decisions…
        </p>
      )}
      {state.status === 'error' && (
        <LoadError error={state.error} message="We couldn't load your decisions." onRetry={retry} />
      )}
      {isEmpty && page === 1 && (
        <div className="panel">
          <p>None of your requests has a decision yet. You'll find it here as soon as it is published.</p>
          <div className="actions">
            <Link to="/mis-solicitudes" className="button button-secondary">
              My requests
            </Link>
          </div>
        </div>
      )}
      {isEmpty && page > 1 && <p className="panel">There are no more decisions.</p>}
      {state.status === 'ready' && !isEmpty && <DecisionTable items={state.data.items} />}

      {(page > 1 || next) && (
        <nav className="pagination" aria-label="Pagination">
          <button
            type="button"
            className="button button-secondary"
            aria-disabled={!canGoBack}
            onClick={() => canGoBack && setCursors(cursors.slice(0, -1))}
          >
            Previous
          </button>
          <span role="status">Page {page}</span>
          <button
            type="button"
            className="button button-secondary"
            aria-disabled={!next}
            onClick={() => next && setCursors([...cursors, next])}
          >
            Next
          </button>
        </nav>
      )}
    </>
  )
}

function DecisionTable({ items }: { items: Resolution[] }) {
  return (
    <table role="table" className="requests" aria-label="Resolved requests">
      <thead role="rowgroup">
        <tr role="row">
          {HEADINGS.map((heading) => (
            <th key={heading} role="columnheader" scope="col">
              {heading}
            </th>
          ))}
        </tr>
      </thead>
      <tbody role="rowgroup">
        {items.map((item) => (
          <tr key={item.id} role="row">
            <td role="cell" data-label="Reference">
              {item.requestNumber ?? '—'}
            </td>
            <td role="cell" data-label="Subject">
              {item.requestId ? (
                <Link to={`/solicitudes/${item.requestId}`} dir="auto">
                  {item.requestSubject ?? 'View request'}
                </Link>
              ) : (
                (item.requestSubject ?? '—')
              )}
            </td>
            <td role="cell" data-label="Decision">
              <span className="status">{getDecisionLabel(item.decision)}</span>
            </td>
            <td role="cell" data-label="Published on">
              <DateTime value={item.publishedOn ?? item.decidedOn} />
            </td>
          </tr>
        ))}
      </tbody>
    </table>
  )
}
