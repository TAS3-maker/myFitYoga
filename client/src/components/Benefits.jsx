function BenefitCard({ icon, title, description }) {
  return (
    <li className="flex flex-col items-center justify-center rounded-[20px] bg-white p-2.5 shadow-[2px_2px_20px_0_#7070703d]">
      <span className="my-2.5 grid size-12 place-items-center rounded-full bg-blush">
        <img src={icon} alt="" width="24" height="24" loading="lazy" />
      </span>
      <h3 className="pt-2.5 font-montserrat font-semibold">{title}</h3>
      <p className="py-2.5 text-sm leading-snug text-[#706f6f]">{description}</p>
    </li>
  )
}

export default function Benefits({ content }) {
  return (
    <section aria-labelledby="benefits-title" className="bg-section-muted px-4 pt-5 pb-8 text-center text-stone-950 sm:pb-10">
      <div className="mx-auto max-w-6xl">
        <h2 id="benefits-title" className="font-montserrat text-2xl font-bold sm:text-3xl">{content.title}</h2>
        <p className="mt-2 text-sm text-[#706f6f] sm:text-base">{content.subtitle}</p>
        <ul className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {content.cards.map(card => <BenefitCard key={card.title} {...card} />)}
        </ul>
      </div>
    </section>
  )
}
