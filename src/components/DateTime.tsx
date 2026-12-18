const FORMAT = new Intl.DateTimeFormat('es-ES', { dateStyle: 'medium', timeStyle: 'short' })

export default function DateTime({ value }: { value: string | null }) {
  if (!value) return <>—</>
  return <time dateTime={value}>{FORMAT.format(new Date(value))}</time>
}
