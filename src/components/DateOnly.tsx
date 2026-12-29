const FORMAT = new Intl.DateTimeFormat('en-GB', { dateStyle: 'medium', timeZone: 'UTC' })

/** Columnas DateOnly de Dataverse: llegan como "2027-01-31" y no deben moverse de día por la zona horaria. */
export default function DateOnly({ value }: { value: string | null }) {
  if (!value) return <>—</>
  const day = value.slice(0, 10)
  return <time dateTime={day}>{FORMAT.format(new Date(`${day}T00:00:00Z`))}</time>
}
