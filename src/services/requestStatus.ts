// Único mapa de al_requeststatus a textos para la persona solicitante.
const LABELS: Record<number, string> = {
  120910000: 'Draft',
  120910001: 'Submitted',
  120910003: 'In review',
  120910004: 'Waiting for your information',
  120910010: 'Approved',
  120910011: 'Rejected',
  120910012: 'Closed',
}

export function getStatusLabel(status: number | null): string {
  return (status !== null && LABELS[status]) || 'In progress'
}
