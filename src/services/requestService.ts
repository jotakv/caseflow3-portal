import { getCurrentUser } from './authService'
import { ApiError, create, FORMATTED, getJson, odataUrl, toLocalPath, update } from './webApi'

// Límites reales de las columnas en Dataverse.
export const SUBJECT_MAX = 150
export const DESCRIPTION_MAX = 4000

const PAGE_SIZE = 10
const GUID = /^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i

export interface RequestType {
  id: string
  name: string
}

export interface RequestSummary {
  id: string
  number: string | null
  subject: string
  type: string | null
  status: number | null
  submittedOn: string | null
  lastChangedOn: string | null
}

export interface RequestDetail extends RequestSummary {
  description: string | null
}

export interface RequestPage {
  items: RequestSummary[]
  next?: string
}

export interface Draft {
  typeId: string
  subject: string
  description: string
}

interface Collection<T> {
  value: T[]
  '@odata.nextLink'?: string
}

interface RequestRow {
  al_requestid: string
  al_requestnumber: string | null
  al_name: string
  al_description?: string | null
  al_requeststatus?: number | null
  al_submittedon?: string | null
  al_laststatuschangedon: string | null
  [typeName: `_al_requesttypeid_value${string}`]: string | null | undefined
}

// Cada columna usada aquí debe figurar en Webapi/<tabla>/fields, y ninguna más.
const SUMMARY_COLUMNS =
  'al_requestid,al_requestnumber,al_name,_al_requesttypeid_value,al_requeststatus,al_submittedon,al_laststatuschangedon'

export const STATUS_DRAFT = 120910000
const STATUS_SUBMITTED = 120910001

function toSummary(row: RequestRow): RequestSummary {
  return {
    id: row.al_requestid,
    number: row.al_requestnumber,
    subject: row.al_name,
    type: row[`_al_requesttypeid_value${FORMATTED}`] ?? null,
    status: row.al_requeststatus ?? null,
    submittedOn: row.al_submittedon ?? null,
    lastChangedOn: row.al_laststatuschangedon,
  }
}

function today(): string {
  const now = new Date()
  const pad = (value: number) => String(value).padStart(2, '0')
  return `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}`
}

/** Tipos activos, habilitados para el portal y vigentes hoy. */
export async function listRequestTypes(): Promise<RequestType[]> {
  const date = today()
  const result = await getJson<Collection<{ al_requesttypeid: string; al_name: string }>>(
    odataUrl('al_requesttypes', {
      $select: 'al_requesttypeid,al_name',
      $filter: [
        'al_isactive eq true',
        'al_portalenabled eq true',
        `(al_validfrom eq null or al_validfrom le ${date})`,
        `(al_validto eq null or al_validto ge ${date})`,
      ].join(' and '),
      $orderby: 'al_sortorder asc,al_name asc',
    }),
  )
  return result.value.map((row) => ({ id: row.al_requesttypeid, name: row.al_name }))
}

/** El filtro por persona lo aplica el servidor (Table Permission de alcance Contact). */
export async function listRequests(cursor?: string): Promise<RequestPage> {
  const path =
    cursor ??
    odataUrl('al_requests', {
      $select: SUMMARY_COLUMNS,
      $orderby: 'al_laststatuschangedon desc,al_requestnumber desc',
    })
  const result = await getJson<Collection<RequestRow>>(path, PAGE_SIZE)
  const next = result['@odata.nextLink']
  return { items: result.value.map(toSummary), next: next && toLocalPath(next) }
}

/** Devuelve null tanto si no existe como si es ajena, para no revelar cuál de las dos es. */
export async function getRequest(id: string): Promise<RequestDetail | null> {
  if (!GUID.test(id)) return null
  try {
    const row = await getJson<RequestRow>(
      odataUrl(`al_requests(${id})`, { $select: `${SUMMARY_COLUMNS},al_description` }),
    )
    return { ...toSummary(row), description: row.al_description ?? null }
  } catch (error) {
    if (error instanceof ApiError && [400, 403, 404].includes(error.status)) return null
    throw error
  }
}

/** Crea la solicitud. No se envía el estado: Draft es el valor por defecto en Dataverse. */
export async function createDraft(draft: Draft): Promise<string | undefined> {
  const contactId = getCurrentUser()?.contactId
  if (!contactId) throw new ApiError(401)
  return create('al_requests', {
    al_name: draft.subject,
    al_description: draft.description,
    'al_requesttypeid@odata.bind': `/al_requesttypes(${draft.typeId})`,
    'al_applicantcontactid@odata.bind': `/contacts(${contactId})`,
  })
}

/**
 * Envía un borrador propio (KB-Q07). Solo se manda el estado: el servidor comprueba que la solicitud es de la persona
 * conectada y está en borrador, y fija la fecha de envío y el historial.
 */
export async function submitRequest(id: string): Promise<void> {
  if (!GUID.test(id)) throw new ApiError(404)
  await update(`al_requests(${id})`, { al_requeststatus: STATUS_SUBMITTED })
}
