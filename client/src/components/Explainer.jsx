const icons = {
  clock: <><circle cx="12" cy="12" r="9" /><path d="M12 6v6l4 2" /></>,
  camera: <><rect x="2" y="6" width="14" height="12" rx="2" /><path d="m16 10 6-3v10l-6-3" /></>,
  badge: <><path d="m12 2 8 4v6c0 5-5 8-8 10-3-2-8-5-8-10V6Z" /><path d="m8 12 3 3 5-6" /></>,
}

function HighlightCard({ icon, title, detail }) {
  return (
    <li className="rounded-xl bg-white px-4 py-4 shadow-[0_2px_14px_#00000012]">
      <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" className="mx-auto mb-2 size-5 text-brand">
        {icons[icon]}
      </svg>
      <h3 className="font-semibold">{title}</h3>
      <p className="mt-1 text-sm text-stone-600">{detail}</p>
    </li>
  )
}

export default function Explainer({ content }) {
  const { video, title, subtitle, highlights } = content
  return (
    <section aria-labelledby="explainer-title" className="bg-white px-4 py-8 text-center text-stone-950">
      <div className="mx-auto max-w-6xl">
        <h2 id="explainer-title" className="font-montserrat text-2xl font-bold sm:text-3xl">{title}</h2>
        <p className="mt-2 text-sm text-stone-600 sm:text-base">{subtitle}</p>
        <video aria-labelledby="explainer-title" controls playsInline preload="none" poster={video.poster}
          className="mt-5 aspect-[3/4] w-full rounded-2xl bg-black sm:aspect-video">
          <source media="(width < 40rem)" src={video.mobile} type="video/mp4" />
          <source src={video.desktop} type="video/mp4" />
        </video>
        <ul className="mt-4 grid gap-3 sm:grid-cols-3">
          {highlights.map(item => <HighlightCard key={item.title} {...item} />)}
        </ul>
      </div>
    </section>
  )
}
