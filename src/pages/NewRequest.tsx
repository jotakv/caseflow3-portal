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
  if (!draft.typeId) errors.typeId = 'Elige un tipo de solicitud.'
  if (!draft.subject) errors.subject = 'Escribe el asunto.'
  else if (draft.subject.length > SUBJECT_MAX)
    errors.subject = `El asunto tiene ${draft.subject.length} caracteres; el máximo es ${SUBJECT_MAX}.`
  if (!draft.description) errors.description = 'Escribe la descripción.'
  else if (draft.description.length > DESCRIPTION_MAX)
    errors.description = `La descripción tiene ${draft.description.length} caracteres; el máximo es ${DESCRIPTION_MAX}.`
  return errors
}

export default function NewRequest() {
  const { state, retry } = useLoad(listRequestTypes, [])

  return (
    <>
      <PageTitle>Nueva solicitud</PageTitle>
      {state.status === 'loading' && (
        <p className="panel" role="status">
          Cargando el formulario…
        </p>
      )}
      {state.status === 'error' && (
        <LoadError
          error={state.error}
          message="No se ha podido cargar el formulario."
          onRetry={retry}
        />
      )}
      {state.status === 'ready' &&
        (state.data.length > 0 ? (
          <RequestForm types={state.data} />
        ) : (
          <p className="panel">Ahora mismo no hay ningún tipo de solicitud disponible.</p>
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
      <p className="hint">Todos los campos son obligatorios.</p>

      <div className="field">
        <label htmlFor="typeId">Tipo</label>
        <select {...fieldProps('typeId')} onChange={(event) => update('typeId', event.target.value)}>
          <option value="">Elige un tipo</option>
          {types.map((type) => (
            <option key={type.id} value={type.id}>
              {type.name}
            </option>
          ))}
        </select>
        {fieldError('typeId')}
      </div>

      <div className="field">
        <label htmlFor="subject">Asunto</label>
        <p id="subject-hint" className="hint">
          Máximo {SUBJECT_MAX} caracteres.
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
        <label htmlFor="description">Descripción</label>
        <p id="description-hint" className="hint">
          Máximo {DESCRIPTION_MAX} caracteres.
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
          {saving ? 'Guardando…' : 'Guardar borrador'}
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
          Tu sesión ha caducado. Copia tu texto antes de iniciar sesión: no se conservará.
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
        No hemos podido confirmar si el borrador se ha guardado. Antes de repetirlo, compruébalo en{' '}
        <Link to="/mis-solicitudes" target="_blank" rel="noopener">
          Mis solicitudes (se abre en otra pestaña)
        </Link>
        .
      </p>
    )
  }
  return (
    <p className="alert" role="alert">
      {status === 403
        ? 'Tu cuenta no tiene permiso para crear solicitudes. El borrador no se ha guardado.'
        : 'El borrador no se ha guardado. Revisa los datos e inténtalo de nuevo.'}
    </p>
  )
}
