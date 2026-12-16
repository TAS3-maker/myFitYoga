import ActionButton from './ActionButton'

function TimingCard({ batch, days, onAction }) {
  return (
    <li className="flex flex-col items-center rounded-xl bg-white px-4 py-6 shadow-[0_2px_14px_#00000012]">
      <span className="grid size-10 place-items-center rounded-full bg-blush text-brand">
        <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" className="size-5">
          <circle cx="12" cy="12" r="9" /><path d="M12 6v6l4 2" />
        </svg>
      </span>
      <h3 className="mt-4 text-2xl font-bold text-brand">{batch.time}</h3>
      <p className="mt-1 font-semibold">{batch.name}</p>
      <p className="mt-2 mb-4 text-sm text-stone-600">{batch.description}</p>
      <button type="button" onClick={() => onAction(batch.name)} aria-label={`${batch.name}, ${batch.time}, ${days}`}
        className="mt-auto cursor-pointer rounded-full bg-section-muted px-4 py-1.5 text-xs text-stone-700 hover:bg-blush focus-visible:outline-brand">
        <span aria-hidden="true">▦ </span>{days}
      </button>
    </li>
  )
}

export default function ClassTimings({ content, onAction }) {
  return (
    <section aria-labelledby="class-timings-title" className="bg-white px-4 py-10 text-center text-stone-950">
      <div className="mx-auto max-w-6xl">
        <h2 id="class-timings-title" className="font-montserrat text-2xl font-bold sm:text-3xl">{content.title}</h2>
        <p className="mt-2 text-sm text-stone-600 sm:text-base">{content.subtitle}</p>
        <ul className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {content.batches.map(batch => <TimingCard key={batch.name} batch={batch} days={content.days} onAction={onAction} />)}
        </ul>
        <div className="mt-7 flex flex-wrap justify-center gap-3">
          {content.actions.map(action => <ActionButton key={action.label} {...action} onAction={onAction} />)}
        </div>
      </div>
    </section>
  )
}
