// Único mapa de al_requeststatus a textos para la persona solicitante.
const LABELS: Record<number, string> = {
  120910000: 'Borrador',
  120910001: 'Enviada',
  120910003: 'En revisión',
  120910004: 'Pendiente de tu información',
  120910010: 'Aprobada',
  120910011: 'Rechazada',
  120910012: 'Cerrada',
}

export function getStatusLabel(status: number | null): string {
  return (status !== null && LABELS[status]) || 'En tramitación'
}
