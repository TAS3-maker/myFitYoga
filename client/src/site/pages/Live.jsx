import { SiteFooter, SiteHeader } from '../Chrome'
import { useSite } from '../context'
import Icon from '../Icon'
import { Backdrop, Photo } from '../media'

function ClassCard({ card, tone, groupHref }) {
  const { openPopup } = useSite()
  const style = `shine mt-5 inline-flex min-h-[38px] max-w-full items-center justify-center gap-1.5 rounded-[20px] border px-4 py-1 text-lg font-medium group-hover:brightness-95 ${tone}`
  const label = <>{card.button} <Icon name="arrow" /></>
  const href = groupHref || card.href
  return (
    <article className="group relative min-w-0 overflow-hidden rounded-[30px] bg-white card-shadow">
      {href
        ? <a href={href} aria-label={`${card.button} · ${card.title}`} className="card-hit-area" />
        : <button type="button" onClick={openPopup} aria-label={`${card.button} · ${card.title}`} className="card-hit-area" />}
      <Photo src={card.image} alt={card.title} width="332" height="230" className="h-[250px] w-full object-contain md:object-cover" />
      <div className="px-2.5 pt-2.5 pb-5 md:p-5">
        <h3 className="text-xl leading-7 font-medium text-ink">{card.title}</h3>
        <p className="mt-0 min-h-[46px] text-base leading-[23px] text-body md:mt-2.5">{card.description}</p>
        <span className={style}>{label}</span>
      </div>
    </article>
  )
}

function Group({ id, content, accent, tone }) {
  return (
    <section id={id} aria-labelledby={`${id}-title`} className="px-2.5 pt-5 md:px-5 md:pb-5">
      <div className="relative isolate mx-auto max-w-[1170px] overflow-hidden rounded-[40px] px-2.5 pt-5 pb-5 md:px-5 md:pb-[35px]">
        <Backdrop src={content.background} />
        <div className="flex flex-wrap items-center gap-x-5 px-2.5 md:flex-nowrap md:justify-between md:px-[5px]">
          <div className="flex items-center gap-2">
            <Photo src={content.icon} width="58" height="58" className="size-10 md:size-[58px]" />
            <h2 id={`${id}-title`} className={`font-inter text-[22px] leading-[44px] font-medium md:leading-9 md:whitespace-nowrap ${accent}`}>{content.title}</h2>
          </div>
          <p className="text-base leading-[29px] text-body md:w-[742px]">{content.description}</p>
        </div>
        <div className="mt-5 grid gap-5 md:mt-6 md:grid-cols-3 md:gap-x-[30px] md:gap-y-[50px]">
          {content.cards.map(card => <ClassCard key={card.title} card={card} tone={tone} groupHref={content.href} />)}
        </div>
      </div>
    </section>
  )
}

export default function Live({ content }) {
  const { hero, men, women } = content
  const choice = 'shine flex h-[50px] w-full max-w-[315px] items-center gap-[11px] rounded-full pl-[11px] font-inter text-xl font-medium text-white md:h-[61px] md:max-w-[322px] md:pl-[26px]'
  return (
    <div className="font-poppins">
      <SiteHeader offer={content.offer} />
      <main>
        <section className="relative isolate flex min-h-[569px] flex-col items-center px-5 pt-20 pb-[90px] text-center md:min-h-[510px] md:pt-[100px] md:pb-[110px]">
          <Backdrop src={hero.background} eager />
          <p className="inline-flex h-[35px] items-center gap-2 rounded-[20px] border border-brand px-[22px] text-sm font-medium text-brand uppercase"><Icon name="video" />{hero.badge}</p>
          <h1 className="mt-2.5 max-w-[780px] font-inter text-[30px] leading-[44px] font-semibold text-ink md:text-5xl md:leading-[48px]">{hero.title} <span className="text-brand">{hero.titleAccent}</span></h1>
          <p className="mt-5 max-w-[790px] text-base leading-[29px] text-body md:text-lg md:leading-[29px]">{hero.description}</p>
          <div className="mt-5 flex w-full flex-col items-center justify-center gap-2.5 md:flex-row md:gap-5">
            <a href="#men" className={`${choice} bg-[#004180]`}><img src={hero.menIcon} alt="" width="45" height="45" className="size-10 md:size-[45px]" />{hero.menButton}</a>
            <a href={women.href || '#women'} className={`${choice} bg-[#c90860]`}><img src={hero.womenIcon} alt="" width="45" height="45" className="size-10 md:size-[45px]" />{hero.womenButton}</a>
          </div>
        </section>
        <div className="md:pt-5"><Group id="men" content={men} accent="text-navy" tone="border-navy bg-ice text-navy" /></div>
        <div className="pb-5"><Group id="women" content={women} accent="text-brand" tone="border-brand bg-rose text-brand" /></div>
      </main>
      <div className="font-inter"><SiteFooter /></div>
    </div>
  )
}
