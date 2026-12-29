import { ApiError, getJson, odataUrl, toLocalPath } from './webApi'

// US-03.5: la persona solicitante ve solo la resolución vigente y publicada de sus propias solicitudes.
// El filtro por persona lo aplica el servidor (Table Permission Parent desde "CF - Applicant - Own Requests").
// Nunca se piden al_internalnotes, al_reason ni al_decidedbyuserid: tampoco están en Webapi/al_resolution/fields.

const PAGE_SIZE = 10
const GUID = /^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i

/** Valores de al_decision. */
export const DECISION = { Approved: 120910000, Rejected: 120910001 } as const

export interface Resolution {
  id: string
  requestId: string | null
  requestNumber: string | null
  requestSubject: string | null
  decision: number | null
  publicMessage: string | null
  decidedOn: string | null
  publishedOn: string | null
  effectiveFrom: string | null
  effectiveTo: string | null
}

export interface ResolutionPage {
  items: Resolution[]
  next?: string
}

interface Collection<T> {
  value: T[]
  '@odata.nextLink'?: string
}

interface ResolutionRow {
  al_resolutionid: string
  _al_requestid_value: string | null
  al_decision: number | null
  al_publicmessage: string | null
  al_decidedon: string | null
  al_publishedon: string | null
  al_effectivefrom: string | null
  al_effectiveto: string | null
  al_requestid?: { al_requestid: string; al_requestnumber: string | null; al_name: string | null } | null
}

// Cada columna usada aquí debe figurar en Webapi/al_resolution/fields, y ninguna más.
const COLUMNS =
  'al_resolutionid,_al_requestid_value,al_decision,al_publicmessage,al_decidedon,al_publishedon,al_effectivefrom,al_effectiveto'

// Barrera de publicación (G0-03): sin esto se verían borradores o versiones sustituidas.
const PUBLISHED = 'al_iscurrent eq true and al_ispublished eq true and statecode eq 0'

function toResolution(row: ResolutionRow): Resolution {
  return {
    id: row.al_resolutionid,
    requestId: row.al_requestid?.al_requestid ?? row._al_requestid_value,
    requestNumber: row.al_requestid?.al_requestnumber ?? null,
    requestSubject: row.al_requestid?.al_name ?? null,
    decision: row.al_decision,
    publicMessage: row.al_publicmessage,
    decidedOn: row.al_decidedon,
    publishedOn: row.al_publishedon,
    effectiveFrom: row.al_effectivefrom,
    effectiveTo: row.al_effectiveto,
  }
}

export function getDecisionLabel(decision: number | null): string {
  if (decision === DECISION.Approved) return 'Approved'
  if (decision === DECISION.Rejected) return 'Rejected'
  return 'Decided'
}

/** Resoluciones publicadas de las solicitudes de la persona, la más reciente primero. */
export async function listResolutions(cursor?: string): Promise<ResolutionPage> {
  const path =
    cursor ??
    odataUrl('al_resolutions', {
      $select: COLUMNS,
      $filter: PUBLISHED,
      $expand: 'al_requestid($select=al_requestid,al_requestnumber,al_name)',
      $orderby: 'al_publishedon desc',
    })
  const result = await getJson<Collection<ResolutionRow>>(path, PAGE_SIZE)
  const next = result['@odata.nextLink']
  return { items: result.value.map(toResolution), next: next && toLocalPath(next) }
}

/** Resolución publicada de una solicitud, o null si aún no tiene (o no es de la persona). */
export async function getResolutionForRequest(requestId: string): Promise<Resolution | null> {
  if (!GUID.test(requestId)) return null
  try {
    const result = await getJson<Collection<ResolutionRow>>(
      odataUrl('al_resolutions', {
        $select: COLUMNS,
        $filter: `_al_requestid_value eq ${requestId} and ${PUBLISHED}`,
        $orderby: 'al_publishedon desc',
        $top: '1',
      }),
    )
    return result.value.length ? toResolution(result.value[0]) : null
  } catch (error) {
    if (error instanceof ApiError && [400, 403, 404].includes(error.status)) return null
    throw error
  }
}
