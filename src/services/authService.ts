// La sesión la gestiona Power Pages en el servidor (cookie). Este código solo decide
// qué se muestra; quien protege los datos son los Table Permissions.

const DEV_SIGNED_OUT = 'cf3-dev-signed-out'

// Solo en `npm run dev`: Vite elimina este usuario de la compilación de producción.
const DEV_USER: PowerPagesUser | undefined = import.meta.env.DEV
  ? {
      userName: 'dev',
      firstName: 'Usuario',
      lastName: 'de desarrollo',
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
  return fullName || user.email || 'Usuario'
}

export async function fetchAntiForgeryToken(): Promise<string> {
  const response = await fetch('/_layout/tokenhtml', { credentials: 'same-origin' })
  if (!response.ok) throw new Error(`Token no disponible (${response.status})`)
  const html = await response.text()
  const token = new DOMParser()
    .parseFromString(html, 'text/html')
    .querySelector<HTMLInputElement>('input[name="__RequestVerificationToken"]')?.value
  if (!token) throw new Error('Token no disponible')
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
  if (!tenant) throw new Error('Proveedor de identidad no disponible')

  const fields = {
    __RequestVerificationToken: await fetchAntiForgeryToken(),
    provider: `https://login.windows.net/${tenant}/`,
    returnUrl,
  }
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
