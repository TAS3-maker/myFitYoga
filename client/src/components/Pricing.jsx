import ActionButton from './ActionButton'

const rupees = new Intl.NumberFormat('en-IN', {
  style: 'currency', currency: 'INR', minimumFractionDigits: 0,
})

function price(paise) {
  return rupees.format(paise / 100)
}

function PlanCard({ plan, cta, onAction }) {
  return (
    <article className={`flex flex-col items-start rounded-2xl border-2 bg-white p-5 shadow-sm lg:p-6 ${plan.featured ? 'border-brand' : 'border-transparent'}`}>
      <span className="rounded-full bg-blush px-3 py-1 text-xs font-semibold text-brand">
        {plan.badge}{plan.featured && ` · Save ${price(plan.originalPaise - plan.pricePaise)}`}
      </span>
      <h3 className="mt-4 text-xl font-semibold">{plan.name}</h3>
      <p className="mt-2 flex flex-wrap items-baseline gap-2">
        <span className="sr-only">Offer price</span>
        <strong className="text-3xl text-brand">{price(plan.pricePaise)}</strong>
        <span className="sr-only">Original price</span>
        <del className="text-sm text-stone-500">{price(plan.originalPaise)}</del>
      </p>
      <p className="mt-3 text-sm leading-relaxed text-stone-600">{plan.description}</p>
      <ul className="my-5 space-y-2 text-sm text-stone-700">
        {plan.features.map(feature => (
          <li key={feature} className="flex gap-2">
            <span aria-hidden="true" className="font-bold text-brand">✓</span>{feature}
          </li>
        ))}
      </ul>
      <div className="mt-auto self-center">
        <ActionButton label={cta} onAction={() => onAction(plan.id)} />
      </div>
    </article>
  )
}

export default function Pricing({ content, onAction, headingId = 'pricing-title' }) {
  const paired = content.plans.length === 2
  return (
    <section aria-labelledby={headingId} className={`bg-section-muted px-4 pb-10 text-stone-950 ${paired ? '' : 'pt-10'}`}>
      <div className={`mx-auto ${paired ? 'max-w-3xl' : 'max-w-6xl'}`}>
        <h2 id={headingId} className="text-center font-montserrat text-2xl font-bold sm:text-3xl">{content.title}</h2>
        <p className="mt-2 text-center text-sm text-stone-600 sm:text-base">{content.subtitle}</p>
        <div className={`mt-6 grid gap-4 ${paired ? 'sm:grid-cols-2' : 'md:grid-cols-3'}`}>
          {content.plans.map(plan => <PlanCard key={plan.id} plan={plan} cta={content.cta} onAction={onAction} />)}
        </div>
      </div>
    </section>
  )
}
