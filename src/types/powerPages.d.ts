export {}

declare global {
  interface PowerPagesUser {
    userName?: string
    firstName?: string
    lastName?: string
    email?: string
    contactId?: string
    userRoles?: string[]
  }

  interface Window {
    Microsoft?: {
      Dynamic365?: {
        Portal?: { User?: PowerPagesUser; tenant?: string }
      }
    }
  }
}
