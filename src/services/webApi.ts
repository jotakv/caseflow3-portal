// Cliente mínimo de la Web API de Power Pages. La sesión viaja en la cookie.
import { fetchAntiForgeryToken } from './authService'
import { trackLoading } from './loadingTracker'

const TOKEN_INVALID = '90040107'
export const FORMATTED = '@OData.Community.Display.V1.FormattedValue'

/** Error sin el detalle del servidor: ese texto puede contener datos internos. */
export class ApiError extends Error {
  constructor(readonly status: number) {
    super(`Web API: ${status}`)
  }
}

let token: Promise<string> | undefined

function getToken(): Promise<string> {
  token ??= fetchAntiForgeryToken().catch((error) => {
    token = undefined
    throw error
  })
  return token
}

async function send(path: string, init: RequestInit, prefer?: string): Promise<Response> {
  const headers: Record<string, string> = {
    Accept: 'application/json',
    __RequestVerificationToken: await getToken(),
  }
  if (init.body) headers['Content-Type'] = 'application/json'
  if (prefer) headers.Prefer = prefer
  Object.assign(headers, init.headers as Record<string, string> | undefined)
  return fetch(path, { ...init, headers, credentials: 'same-origin' })
}

async function request(path: string, init: RequestInit = {}, prefer?: string): Promise<Response> {
  let response = await send(path, init, prefer)
  // Solo se repite si el servidor ha rechazado el token, es decir, sin haber hecho nada.
  // No se reintentan otros errores: repetir un alta podría duplicar la solicitud.
  if (response.status === 403) {
    const body = await response.clone().json().catch(() => undefined)
    if (String(body?.error?.code).toLowerCase() === TOKEN_INVALID) {
      token = undefined
      response = await send(path, init, prefer)
    }
  }
  if (!response.ok) throw new ApiError(response.status)
  return response
}

export function odataUrl(resource: string, query: Record<string, string>): string {
  const params = Object.entries(query).map(([key, value]) => `${key}=${encodeURIComponent(value)}`)
  return `/_api/${resource}?${params.join('&')}`
}

export async function getJson<T>(path: string, pageSize?: number): Promise<T> {
  const prefer = ['odata.include-annotations="OData.Community.Display.V1.FormattedValue"']
  if (pageSize) prefer.push(`odata.maxpagesize=${pageSize}`)
  return trackLoading(async () => {
    const response = await request(path, {}, prefer.join(','))
    return (await response.json()) as T
  })
}

/** Crea un registro y devuelve su id, si el servidor lo comunica. */
export async function create(entitySet: string, body: object): Promise<string | undefined> {
  const response = await trackLoading(() =>
    request(`/_api/${entitySet}`, { method: 'POST', body: JSON.stringify(body) }),
  )
  const id =
    response.headers.get('entityid') ??
    response.headers.get('OData-EntityId') ??
    response.headers.get('Location')
  return id?.match(/[0-9a-f]{8}(?:-[0-9a-f]{4}){3}-[0-9a-f]{12}/i)?.[0]
}

/** Actualiza un registro existente. If-Match evita que un PATCH cree el registro si no existe. */
export async function update(path: string, body: object): Promise<void> {
  await trackLoading(() =>
    request(`/_api/${path}`, { method: 'PATCH', body: JSON.stringify(body), headers: { 'If-Match': '*' } }),
  )
}

/** El enlace a la página siguiente es absoluto: se conserva solo la ruta, en este mismo sitio. */
export function toLocalPath(nextLink: string): string {
  const url = new URL(nextLink, window.location.origin)
  if (!url.pathname.startsWith('/_api/')) throw new Error('Invalid page link')
  return url.pathname + url.search
}
