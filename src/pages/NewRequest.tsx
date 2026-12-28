import { useRef, useState, type FormEvent } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import LoadError from '../components/LoadError'
import LoginButton from '../components/LoginButton'
import PageTitle from '../components/PageTitle'
import { useLoad } from '../hooks/useLoad'
import {
  createDraft,
  DESCRIPTION_MAX,
  listRequestTypes,
  SUBJECT_MAX,
  type Draft,
  type RequestType,
} from '../services/requestService'
import { ApiError } from '../services/webApi'

type Errors = Partial<Record<keyof Draft, string>>

const FIELDS: (keyof Draft)[] = ['typeId', 'subject', 'description']

function validate(draft: Draft): Errors {
  const errors: Errors = {}
  if (!draft.typeId) errors.typeId = 'Choose a request type.'
  if (!draft.subject) errors.subject = 'Enter a subject.'
  else if (draft.subject.length > SUBJECT_MAX)
    errors.subject = `The subject has ${draft.subject.length} characters; the maximum is ${SUBJECT_MAX}.`
  if (!draft.description) errors.description = 'Enter a description.'
  else if (draft.description.length > DESCRIPTION_MAX)
    errors.description = `The description has ${draft.description.length} characters; the maximum is ${DESCRIPTION_MAX}.`
  return errors
}

export default function NewRequest() {
  const { state, retry } = useLoad(listRequestTypes, [])

  return (
    <>
      <PageTitle>New request</PageTitle>
      {state.status === 'loading' && (
        <p className="panel" role="status">
          Loading the form…
        </p>
      )}
      {state.status === 'error' && (
        <LoadError
          error={state.error}
          message="We couldn't load the form."
          onRetry={retry}
        />
      )}
      {state.status === 'ready' &&
        (state.data.length > 0 ? (
          <RequestForm types={state.data} />
        ) : (
          <p className="panel">There are no request types available right now.</p>
        ))}
    </>
  )
}

function RequestForm({ types }: { types: RequestType[] }) {
  const navigate = useNavigate()
  const formRef = useRef<HTMLFormElement>(null)
  const sending = useRef(false)
  const [draft, setDraft] = useState<Draft>({ typeId: '', subject: '', description: '' })
  const [errors, setErrors] = useState<Errors>({})
  const [saving, setSaving] = useState(false)
  const [failure, setFailure] = useState<number>()

  function update(field: keyof Draft, value: string) {
    setDraft((current) => ({ ...current, [field]: value }))
    setErrors((current) => ({ ...current, [field]: undefined }))
  }

  async function handleSubmit(event: FormEvent) {
    event.preventDefault()
    // La referencia bloquea un segundo envío antes de que React desactive el botón.
    if (sending.current) return

    const clean: Draft = {
      typeId: draft.typeId,
      subject: draft.subject.trim(),
      description: draft.description.trim(),
    }
    const found = validate(clean)
    setErrors(found)
    setFailure(undefined)
    const firstInvalid = FIELDS.find((field) => found[field])
    if (firstInvalid) {
      formRef.current?.querySelector<HTMLElement>(`#${firstInvalid}`)?.focus()
      return
    }

    sending.current = true
    setSaving(true)
    try {
      const id = await createDraft(clean)
      navigate(id ? `/solicitudes/${id}` : '/mis-solicitudes', {
        replace: true,
        state: { saved: true },
      })
    } catch (error) {
      setFailure(error instanceof ApiError ? error.status : 0)
      sending.current = false
      setSaving(false)
    }
  }

  const fieldProps = (field: keyof Draft, hasHint = false) => ({
    id: field,
    value: draft[field],
    required: true,
    'aria-invalid': Boolean(errors[field]),
    'aria-describedby':
      [hasHint && `${field}-hint`, errors[field] && `${field}-error`].filter(Boolean).join(' ') ||
      undefined,
  })
  const fieldError = (field: keyof Draft) =>
    errors[field] && (
      <p id={`${field}-error`} className="error-text">
        {errors[field]}
      </p>
    )

  return (
    <form ref={formRef} className="form" onSubmit={handleSubmit} noValidate>
      <p className="hint">All fields are required.</p>

      <div className="field">
        <label htmlFor="typeId">Type</label>
        <select {...fieldProps('typeId')} onChange={(event) => update('typeId', event.target.value)}>
          <option value="">Choose a type</option>
          {types.map((type) => (
            <option key={type.id} value={type.id}>
              {type.name}
            </option>
          ))}
        </select>
        {fieldError('typeId')}
      </div>

      <div className="field">
        <label htmlFor="subject">Subject</label>
        <p id="subject-hint" className="hint">
          Maximum {SUBJECT_MAX} characters.
        </p>
        <input
          {...fieldProps('subject', true)}
          type="text"
          dir={draft.subject ? 'auto' : undefined}
          autoComplete="off"
          onChange={(event) => update('subject', event.target.value)}
        />
        {fieldError('subject')}
      </div>

      <div className="field">
        <label htmlFor="description">Description</label>
        <p id="description-hint" className="hint">
          Maximum {DESCRIPTION_MAX} characters.
        </p>
        <textarea
          {...fieldProps('description', true)}
          rows={7}
          dir={draft.description ? 'auto' : undefined}
          onChange={(event) => update('description', event.target.value)}
        />
        {fieldError('description')}
      </div>

      {failure !== undefined && <SaveError status={failure} />}

      <div className="actions">
        <button type="submit" className="button" disabled={saving}>
          {saving ? 'Saving…' : 'Save draft'}
        </button>
      </div>
    </form>
  )
}

function SaveError({ status }: { status: number }) {
  if (status === 401) {
    return (
      <div className="alert">
        <p role="alert">
          Your session has expired. Copy your text before signing in: it will not be kept.
        </p>
        <div className="actions">
          <LoginButton returnUrl="/nueva-solicitud" />
        </div>
      </div>
    )
  }
  // Sin respuesta o con error del servidor, el registro puede haberse creado igualmente.
  if (status === 0 || status >= 500) {
    return (
      <p className="alert" role="alert">
        We couldn't confirm whether the draft was saved. Before trying again, check{' '}
        <Link to="/mis-solicitudes" target="_blank" rel="noopener">
          My requests (opens in a new tab)
        </Link>
        .
      </p>
    )
  }
  return (
    <p className="alert" role="alert">
      {status === 403
        ? 'Your account is not allowed to create requests. The draft was not saved.'
        : 'The draft was not saved. Check the details and try again.'}
    </p>
  )
}
