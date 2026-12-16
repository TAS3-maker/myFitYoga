export default function AnnouncementBar({ title, offer, terms }) {
  return (
    <aside aria-label="Special offer" className="bg-brand px-3 py-3 text-center text-sm font-semibold text-white">
      <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-center gap-x-4 gap-y-1.5 md:justify-between">
        <span>{title}</span>
        <span className="rounded-full bg-white px-4 py-1 text-green-800">{offer}</span>
        <span>{terms}</span>
      </div>
    </aside>
  )
}
