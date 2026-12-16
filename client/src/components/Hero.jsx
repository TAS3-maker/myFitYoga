import desktop from '../assets/hero-desktop.webp'
import mobile from '../assets/hero-mobile.webp'
import ActionButton from './ActionButton'

export default function Hero({ content, onAction }) {
  return (
    <section aria-labelledby="hero-title" className="relative isolate grid min-h-[28rem] place-items-center bg-stone-800 px-4 py-12 text-center text-white md:min-h-[clamp(32rem,31.2vw,44rem)]">
      <picture className="absolute inset-0 -z-10">
        <source media="(max-width: 640px)" srcSet={mobile} />
        <img src={desktop} alt="" fetchPriority="high" className="size-full object-cover object-center md:object-[50%_54%]" />
      </picture>
      <div className="mx-auto max-w-4xl">
        <span className="inline-block rounded-full bg-blush px-4 py-2 text-sm font-semibold text-brand">{content.badge}</span>
        <h1 id="hero-title" className="mt-4 font-montserrat text-4xl leading-tight font-bold md:text-5xl">{content.title}</h1>
        <p className="mt-2 text-xl font-bold md:text-2xl">{content.subtitle}</p>
        <p className="mx-auto mt-4 max-w-2xl text-base leading-relaxed">{content.description}</p>
        <div className="mt-7 flex flex-wrap justify-center gap-3">
          {content.actions.map(action => <ActionButton key={action.label} {...action} onAction={onAction} />)}
        </div>
        <div className="mt-5"><ActionButton {...content.course} onAction={onAction} /></div>
      </div>
    </section>
  )
}
