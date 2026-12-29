import { SiteHeader, SiteFooter } from '../Chrome'
import { useSite } from '../context'
import { Backdrop, Photo } from '../media'
import Icon from '../Icon'

function Action({ item, className, children, label }) {
  const { openPopup } = useSite()
  return item.href
    ? <a className={className} href={item.href} aria-label={label}>{children}</a>
    : <button className={className} type="button" onClick={openPopup} aria-label={label}>{children}</button>
}

function Hero({ hero, consultation }) {
  return <section className="relative isolate px-5 py-16 text-center md:py-[100px]">
    <Backdrop src={hero.background} eager className="object-cover" />
    <p className="inline-flex items-center gap-1 rounded-full border border-brand px-4 py-2 text-sm font-medium text-brand uppercase">
      <Icon name={consultation ? 'calendar' : 'play'} />{hero.badge}
    </p>
    <h1 className="mx-auto mt-2.5 font-inter text-[32px] leading-none font-semibold text-ink md:text-5xl">
      {hero.title}<br />
      {consultation ? <span className="text-brand">{hero.accent}</span> : <>
        <span className="text-navy">{hero.men}</span> {hero.conjunction} <span className="text-brand">{hero.women}</span> {hero.ending}
      </>}
    </h1>
    <p className="mx-auto mt-5 max-w-[790px] leading-[29px] text-body md:text-lg">{hero.description}</p>
    <ul className="mx-auto mt-5 flex max-w-[920px] flex-wrap justify-center">
      {consultation ? hero.features.map(feature => <li key={feature.label} className="flex w-1/3 max-w-[262px] flex-col items-center gap-2 border-gray-200 px-2 py-3 font-semibold text-ink md:border-r md:text-xl md:last:border-0">
        <img src={feature.icon} alt="" className="h-10 max-w-full" />
        <span className="max-w-[195px]">{feature.label}</span>
      </li>) : hero.features.map(label => <li key={label} className="w-1/2 border-r border-brand px-2 py-2 font-inter font-medium text-brand md:w-1/4 md:text-xl">{label}</li>)}
    </ul>
    {consultation && <Action item={hero} className="shine pill-shadow mx-auto mt-7 inline-flex min-h-12 w-full max-w-[530px] items-center justify-center gap-2 rounded-full bg-brand px-5 py-3 font-semibold text-white">
      {hero.button} <Icon name="arrowRight" />
    </Action>}
  </section>
}

function Group({ group, women, consultation }) {
  const accent = women ? 'text-brand' : 'text-navy'
  const tint = women ? 'bg-rose' : 'bg-ice'
  return <section id={women ? 'women' : 'men'} className={`relative isolate overflow-hidden rounded-[38px] px-4 pt-5 pb-10 md:px-5 ${consultation ? '' : tint}`}>
    <Backdrop src={group.background} />
    <div className="mb-5 flex flex-wrap items-center gap-x-6 gap-y-2 md:px-2">
      <Photo src={group.icon} className="size-12 md:size-14" />
      <h2 className={`font-inter text-[22px] font-medium md:min-w-[295px] ${accent}`}>{group.title}</h2>
      <p className="text-body">{group.description}</p>
    </div>
    <div className={`mx-auto grid gap-[30px] ${consultation ? (group.cards.length === 1 ? 'max-w-[360px]' : 'md:grid-cols-3') : 'max-w-[834px] md:grid-cols-2'}`}>
      {group.cards.map(card => <article key={card.title} className="group relative flex min-w-0 flex-col overflow-hidden rounded-[30px] bg-white card-shadow">
        <Action item={card} className="card-hit-area" label={`${card.button} · ${card.title}`} />
        <Photo src={card.image} alt={consultation ? '' : card.title} className={`h-[250px] w-full ${consultation ? 'bg-[#898d8e] object-contain object-bottom' : 'object-cover'}`} />
        <div className="flex grow flex-col items-start p-5">
          <h3 className="text-xl leading-7 font-medium text-ink">{card.title}</h3>
          <p className="mt-2.5 mb-5 leading-[23px] text-body">{card.description}</p>
          <span className={`shine mt-auto rounded-full px-5 py-1 font-medium group-hover:brightness-95 ${accent} ${tint} ${consultation ? 'border text-lg' : women ? 'text-sm' : 'pill-shadow'}`}>
            {women && !consultation && <Icon name="play" />} {card.button} {(consultation || !women) && <Icon name="arrow" />}
          </span>
        </div>
      </article>)}
    </div>
  </section>
}

export default function Catalogue({ content }) {
  const { hero, men, women, callout } = content
  return <div className="font-poppins">
    <SiteHeader offer={content.offer} />
    <main>
      <Hero hero={hero} consultation={Boolean(callout)} />
      <div className="mx-auto grid max-w-[1210px] gap-[30px] px-5 py-10">
        <Group group={men} consultation={Boolean(callout)} />
        <Group group={women} women consultation={Boolean(callout)} />
        {callout && <section className="flex flex-wrap items-center justify-around gap-5 rounded-[38px] bg-linear-to-r from-[#f88db4] via-pink to-pink p-6 text-white md:min-h-40">
          <Photo src={callout.image} className="h-20 brightness-0 invert" />
          <div className="max-w-[535px]"><h2 className="text-[26px] font-semibold">{callout.title}</h2><p className="mt-1 text-lg">{callout.description}</p></div>
          <Action item={callout} className="shine rounded-full border border-brand bg-rose px-6 py-2 font-medium text-brand"><Icon name="calendar" /> {callout.button} <Icon name="arrow" /></Action>
        </section>}
      </div>
    </main>
    <div className="font-inter"><SiteFooter /></div>
  </div>
}
