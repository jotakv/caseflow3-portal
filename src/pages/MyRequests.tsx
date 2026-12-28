import { useState } from 'react'
import { Link } from 'react-router-dom'
import DateTime from '../components/DateTime'
import LoadError from '../components/LoadError'
import PageTitle from '../components/PageTitle'
import SavedNotice from '../components/SavedNotice'
import { useLoad } from '../hooks/useLoad'
import { listRequests, type RequestSummary } from '../services/requestService'
import { getStatusLabel } from '../services/requestStatus'

const HEADINGS = [
  'Reference',
  'Subject',
  'Type',
  'Status',
  'Submitted on',
  'Last updated',
]

export default function MyRequests() {
  // Dataverse solo da el enlace a la página siguiente: se guardan los ya recorridos para volver.
  const [cursors, setCursors] = useState<string[]>([])
  const { state, retry } = useLoad(() => listRequests(cursors[cursors.length - 1]), [cursors])

  const page = cursors.length + 1
  const next = state.status === 'ready' ? state.data.next : undefined
  const canGoBack = state.status !== 'loading' && page > 1
  const isEmpty = state.status === 'ready' && state.data.items.length === 0

  return (
    <>
      <PageTitle>My requests</PageTitle>
      <SavedNotice />

      {state.status === 'loading' && (
        <p className="panel" role="status">
          Loading your requests…
        </p>
      )}
      {state.status === 'error' && (
        <LoadError
          error={state.error}
          message="We couldn't load your requests."
          onRetry={retry}
        />
      )}
      {isEmpty && page === 1 && (
        <div className="panel">
          <p>You don't have any requests yet.</p>
          <div className="actions">
            <Link to="/nueva-solicitud" className="button">
              New request
            </Link>
          </div>
        </div>
      )}
      {isEmpty && page > 1 && <p className="panel">There are no more requests.</p>}
      {state.status === 'ready' && !isEmpty && <RequestTable items={state.data.items} />}

      {(page > 1 || next) && (
        <nav className="pagination" aria-label="Pagination">
          {/* aria-disabled en lugar de disabled: así no se pierde el foco al cambiar de página. */}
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

// Los roles explícitos conservan la semántica de tabla cuando el CSS la muestra como tarjetas.
function RequestTable({ items }: { items: RequestSummary[] }) {
  return (
    <table role="table" className="requests" aria-label="My requests">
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
              {item.number ?? '—'}
            </td>
            <td role="cell" data-label="Subject">
              <Link to={`/solicitudes/${item.id}`} dir="auto">
                {item.subject}
              </Link>
            </td>
            <td role="cell" data-label="Type">
              {item.type ?? '—'}
            </td>
            <td role="cell" data-label="Status">
              <span className="status">{getStatusLabel(item.status)}</span>
            </td>
            <td role="cell" data-label="Submitted on">
              <DateTime value={item.submittedOn} />
            </td>
            <td role="cell" data-label="Last updated">
              <DateTime value={item.lastChangedOn} />
            </td>
          </tr>
        ))}
      </tbody>
    </table>
  )
}
