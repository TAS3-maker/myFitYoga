export default function ActionButton({ label, tone, phone, onAction }) {
  const colors = tone === 'light' ? 'bg-peach text-stone-900' : 'bg-brand text-white'

  return (
    <button type="button" onClick={() => onAction(label)}
      className={`inline-flex min-h-11 cursor-pointer items-center justify-center gap-1.5 rounded-full px-5 text-sm font-semibold hover:brightness-95 focus-visible:outline-2 focus-visible:outline-offset-2 sm:min-w-32 sm:px-9 ${colors}`}>
      {phone && <span aria-hidden="true">☎</span>}
      {label}
    </button>
  )
}
