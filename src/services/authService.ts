// La sesión la gestiona Power Pages en el servidor (cookie). Este código solo decide
// qué se muestra; quien protege los datos son los Table Permissions.

import { beginLoading } from './loadingTracker'

const DEV_SIGNED_OUT = 'cf3-dev-signed-out'

// Solo en `npm run dev`: Vite elimina este usuario de la compilación de producción.
const DEV_USER: PowerPagesUser | undefined = import.meta.env.DEV
  ? {
      userName: 'dev',
      firstName: 'Development',
      lastName: 'user',
      contactId: '00000000-0000-0000-0000-000000000000',
      userRoles: ['Authenticated Users', 'CF External Applicant'],
    }
  : undefined

export function getCurrentUser(): PowerPagesUser | undefined {
  if (import.meta.env.DEV) {
    return sessionStorage.getItem(DEV_SIGNED_OUT) ? undefined : DEV_USER
  }
  const user = window.Microsoft?.Dynamic365?.Portal?.User
  return user?.userName ? user : undefined
}

export function getDisplayName(user: PowerPagesUser): string {
  const fullName = [user.firstName, user.lastName].filter(Boolean).join(' ')
  return fullName || user.email || 'User'
}

export async function fetchAntiForgeryToken(): Promise<string> {
  const response = await fetch('/_layout/tokenhtml', { credentials: 'same-origin' })
  if (!response.ok) throw new Error(`Token not available (${response.status})`)
  const html = await response.text()
  const token = new DOMParser()
    .parseFromString(html, 'text/html')
    .querySelector<HTMLInputElement>('input[name="__RequestVerificationToken"]')?.value
  if (!token) throw new Error('Token not available')
  return token
}

/** Abre el inicio de sesión de Microsoft Entra ID y vuelve a `returnUrl`. */
export async function login(returnUrl: string): Promise<void> {
  if (import.meta.env.DEV) {
    sessionStorage.removeItem(DEV_SIGNED_OUT)
    window.location.assign(returnUrl)
    return
  }

  // El identificador del proveedor se obtiene del sitio: no se guarda ningún tenant en el código.
  const tenant = window.Microsoft?.Dynamic365?.Portal?.tenant
  if (!tenant) throw new Error('Identity provider not available')

  const endLoading = beginLoading()
  try {
    const token = await fetchAntiForgeryToken()
    submitLogin({
      __RequestVerificationToken: token,
      provider: `https://login.windows.net/${tenant}/`,
      returnUrl,
    })
    // La barra sigue hasta salir de la página; si se vuelve atrás y se restaura, se retira.
    window.addEventListener('pageshow', endLoading, { once: true })
  } catch (error) {
    endLoading()
    throw error
  }
}

function submitLogin(fields: Record<string, string>): void {
  const form = document.createElement('form')
  form.method = 'POST'
  form.action = '/Account/Login/ExternalLogin'
  for (const [name, value] of Object.entries(fields)) {
    const input = document.createElement('input')
    input.type = 'hidden'
    input.name = name
    input.value = value
    form.appendChild(input)
  }
  document.body.appendChild(form)
  form.submit()
}

export function logout(): void {
  if (import.meta.env.DEV) {
    sessionStorage.setItem(DEV_SIGNED_OUT, '1')
    window.location.assign('/')
    return
  }
  window.location.assign(`/Account/Login/LogOff?returnUrl=${encodeURIComponent('/')}`)
}
