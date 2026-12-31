import { useRef, useState } from 'react'
import { submitRequest } from '../services/requestService'
import { ApiError } from '../services/webApi'

interface Props {
  requestId: string
  onSubmitted: () => void
}

/** Envío de un borrador propio. El servidor decide si se puede enviar; aquí solo se evita el doble clic. */
export default function SubmitDraft({ requestId, onSubmitted }: Props) {
  const sending = useRef(false)
  const [busy, setBusy] = useState(false)
  const [failure, setFailure] = useState<number>()

  async function handleClick() {
    if (sending.current) return
    sending.current = true
    setBusy(true)
    setFailure(undefined)
    try {
      await submitRequest(requestId)
      onSubmitted()
    } catch (error) {
      setFailure(error instanceof ApiError ? error.status : 0)
    } finally {
      sending.current = false
      setBusy(false)
    }
  }

  return (
    <section className="panel" aria-labelledby="submit-heading">
      <h2 id="submit-heading" className="section-title">
        Submit your request
      </h2>
      <p>This request is a draft. Once you submit it, it can't be changed and we'll start processing it.</p>
      {failure !== undefined && <SubmitError status={failure} />}
      <div className="actions">
        <button type="button" className="button" onClick={handleClick} disabled={busy}>
          {busy ? 'Submitting…' : 'Submit request'}
        </button>
      </div>
    </section>
  )
}

function SubmitError({ status }: { status: number }) {
  const message =
    status === 401
      ? 'Your session has expired. Sign in again and submit the request.'
      : status === 403
        ? "You can't submit this request."
        : status === 0 || status >= 500
          ? "We couldn't confirm whether the request was submitted. Reload the page to check its status."
          : "The request couldn't be submitted. Reload the page to check its status, and try again."
  return (
    <p className="alert" role="alert">
      {message}
    </p>
  )
}
