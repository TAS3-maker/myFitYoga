import { SiteFooter, SiteHeader } from '../Chrome'
import { useSite } from '../context'
import Icon from '../Icon'
import { Backdrop, LazyVideo, Photo, useNear } from '../media'
import LeadConnectorForm from '../LeadConnectorForm'
import Reels from '../Reels'
import OfferBanner from '../OfferBanner.jsx'

const heading = 'text-[30px] leading-[44px] font-medium text-ink md:text-5xl md:leading-[60px]'
const lead = 'mx-auto mt-5 max-w-[790px] text-lg leading-[29px] text-body'

function HeroPanel({ panel, women, href }) {
  const colour = women ? 'text-[#8a1245]' : 'text-[#0a2f73]'
  return (
    <a href={href} aria-label={panel.badge}
      className={`@container group relative block aspect-[560/367] min-w-0 overflow-hidden rounded-t-[clamp(14px,2vw,28px)] border border-white/60 bg-gradient-to-b xl:aspect-[600/367] ${women
      ? 'rounded-tl-[25%] from-[#f8cee0]/35 to-[#f8cee0]/60'
      : 'rounded-tr-[25%] from-[#d3e4f0]/35 to-[#d3e4f0]/60'}`}>
      <div className={`absolute top-1/2 z-10 flex w-[40%] -translate-y-1/2 flex-col items-start md:top-[8%] md:translate-y-0 md:gap-[2cqw] ${women ? 'right-[4%] top-1/2 mt-5 md:top-0 md:mt-0' : 'left-[5%]'}`}>
        <h2 className={`font-playfair text-[7.8cqw] leading-[1.12] font-bold ${colour}`}>
          {panel.title.map(line => <span key={line} className="block">{line}</span>)}
        </h2>
        <span className={`shine mt-[3cqw] flex min-h-[9cqw] max-w-full shrink-0 items-center gap-[1cqw] rounded-full border border-white/60 py-[1cqw] pr-[1.75cqw] pl-[1cqw] text-[2.65cqw] leading-tight font-bold text-white transition-[filter] group-hover:brightness-110 md:order-first md:mt-0 ${women
          ? 'bg-linear-to-r from-[#bb0059] to-[#e61669] shadow-[0_4px_12px_#a3025340]'
          : 'bg-linear-to-r from-[#05275f] to-[#1459ac] shadow-[0_4px_12px_#072b673f]'}`}>
          <span className="grid size-[5.8cqw] shrink-0 place-items-center rounded-full bg-white"><img src={panel.badgeIcon} alt="" width="30" height="30" className="size-[5.3cqw]" /></span>
          <span className="min-w-0">{panel.badge}</span>
          <Icon name="arrowRight" className="text-[2.4cqw]" />
        </span>
      </div>
      <ul className={`absolute z-10 flex -translate-x-1/2 md:top-[44cqw] md:translate-x-0 ${women
        ? 'top-[2%] left-[72%] md:right-[11%] md:left-auto'
        : 'top-[4%] left-[18%] md:left-[1%]'}`}>
        {panel.points.map(point => (
          <li key={point.label} className={`w-[15cqw] text-center text-[2.5cqw] leading-tight font-medium ${colour}`}>
            <span className="mx-auto mb-[1.3cqw] grid size-[6cqw] place-items-center rounded-full bg-white shadow-[0_2px_8px_#00000014]"><img src={point.icon} alt="" className="size-[4.2cqw]" /></span>
            {point.label}
          </li>
        ))}
      </ul>
      <img src={panel.image} alt={women ? 'Woman practicing yoga' : 'Man practicing yoga'} fetchPriority="low" decoding="async"
        className={`absolute bottom-[4%] object-contain object-bottom ${women
          ? 'left-[2%] h-[72%] w-[53%]'
          : 'right-[-6%] h-[72%] w-auto max-w-none md:right-[-10%]'}`} />
    </a>
  )
}

function Hero({ hero, womenLiveHref }) {
  return (
    <section className="relative isolate bg-[linear-gradient(#f6d9e6,#f3cfdc_22%,#f7dcc7_45%,#cfd9e8_70%,#c3d3e6)] pt-8 text-center">
      <Backdrop src={hero.background} eager className="object-cover object-top" />
      <p className="flex items-center justify-center gap-3.5 text-[11px] leading-[17px] font-medium tracking-[1.5px] text-pink uppercase before:h-px before:w-5 before:bg-pink/50 after:h-px after:w-5 after:bg-pink/50 md:text-sm md:leading-[21px] md:tracking-[2.4px] md:before:w-10 md:after:w-10">{hero.eyebrow}</p>
      <h1 className="mx-auto mt-2 max-w-[960px] px-4 text-[28px] leading-[1.15] font-bold text-[#1c2559] md:text-[52px]">
        <span className="block">{hero.title}</span>{' '}
        <em className="text-[#0b3d91]">{hero.titleMen}</em> &amp; <em className="text-[#e0457b]">{hero.titleWomen}</em> <span className="text-[#8a1245]">{hero.titleEnd}</span>
      </h1>
      <p className="mx-auto mt-3.5 max-w-[760px] px-4 text-[13px] leading-[1.6] text-[#555a6e] md:text-[15px]">{hero.description}</p>
      <div className="mx-auto mt-[22px] grid max-w-[680px] gap-[22px] px-3.5 text-left md:mt-[30px] md:max-w-[1200px] md:grid-cols-2 xl:max-w-[1280px] xl:gap-10 xl:px-5">
        <HeroPanel panel={hero.men} href="#live-men" />
        <HeroPanel panel={hero.women} href={womenLiveHref || '#live-women'} women />
      </div>
      <div className="bg-gradient-to-b from-white/85 to-white to-40% px-4 pt-4 pb-5 text-left md:pt-[22px] md:pb-[26px]">
        <ul className="mx-auto grid max-w-[1200px] md:grid-cols-4 md:justify-items-center md:divide-x md:divide-[#eee6ea]">
          {hero.features.map(feature => (
            <li key={feature.lines[0]} className="flex w-full items-center gap-3 p-2.5 max-md:border-t max-md:border-[#eee6ea] max-md:first:border-0 md:justify-center md:p-1">
              <span className="grid size-10 shrink-0 place-items-center rounded-[10px] bg-[#fdf2f6]"><img src={feature.icon} alt="" width="28" height="28" /></span>
              <span className="text-xs leading-[16.2px] font-medium text-[#4a4a5a]">{feature.lines.map(line => <span key={line} className="block">{line}</span>)}</span>
            </li>
          ))}
        </ul>
      </div>
    </section>
  )
}

function ProgrammeCard({ card, women, narrow, groupHref }) {
  const { openPopup } = useSite()
  const href = groupHref || (!women && card.href)
  return (
    <article className={`group relative flex min-w-0 flex-col overflow-hidden rounded-[30px] bg-white card-shadow ${narrow ? 'md:w-[390px]' : 'md:w-[347px]'}`}>
      {href
        ? <a href={href} aria-label={card.title} className="card-hit-area" />
        : <button type="button" onClick={openPopup} aria-label={card.title} className="card-hit-area" />}
      <Photo src={card.image} alt={card.title} width="332" height="230"
        className={`aspect-[4/3] h-auto w-full object-contain md:h-[250px] md:aspect-auto md:object-cover ${women ? 'bg-rose' : 'bg-ice'}`} />
      <div className="flex grow flex-col items-start px-2.5 pt-5 pb-5 md:px-[15px]">
        <div className="md:px-[5px]">
          <h3 className="text-xl leading-7 font-medium text-ink">{card.title}</h3>
          <p className="mt-2.5 text-base leading-[23px] text-body">{card.description}</p>
        </div>
        {women && !groupHref ? (
          <ul className="mt-auto flex flex-wrap gap-2.5 pt-5">
            {card.tags.map(tag => (
              <li key={tag.label}>
                <span className="shine inline-flex min-h-[34px] items-center gap-[5px] rounded-[20px] bg-rose px-2.5 text-sm text-black group-hover:brightness-95"><Icon name={tag.icon} className="text-brand" />{tag.label}</span>
              </li>
            ))}
          </ul>
        ) : (
          <div className="mt-auto pt-7">
            <span className={`shine inline-flex min-h-[47px] items-center rounded-[30px] px-[25px] py-1 text-center text-lg font-medium pill-shadow group-hover:brightness-95 md:min-h-[33px] md:text-base ${women ? 'bg-rose text-brand' : 'bg-ice text-navy'}`}>
              <span>{card.button || card.title} <Icon name="arrow" className="align-[-2px]" /></span>
            </span>
          </div>
        )}
      </div>
    </article>
  )
}

function ProgrammeGroup({ group, women, id }) {
  const narrow = group.cards.length === 2
  return (
    <div id={id} className={`relative mt-[30px] scroll-mt-28 rounded-[40px] px-2.5 pt-2.5 pb-[21px] ${women ? 'bg-rose' : 'bg-ice'}`}>
      <div className="mx-auto flex max-w-[1110px] flex-wrap items-center justify-between gap-x-5 px-2.5 pb-5 text-left md:min-h-[69px] md:flex-nowrap md:px-0 md:pb-[5px]">
        <div className="flex items-center gap-2.5">
          <Photo src={group.icon} width="56" height="56" className="size-9 md:size-14" />
          <h3 className={`text-[20px] leading-9 font-medium md:text-[22px] md:whitespace-nowrap ${women ? 'text-brand' : 'text-navy'}`}>{group.title}</h3>
        </div>
        <p className="text-base leading-[29px] text-body md:max-w-[730px]">{group.description}</p>
      </div>
      <div className="mt-2.5 grid min-w-0 grid-cols-1 gap-5 text-left md:flex md:justify-center md:gap-[30px]">
        {group.cards.map(card => <ProgrammeCard key={card.title} card={card} women={women} narrow={narrow} groupHref={id === 'live-women' ? group.href : undefined} />)}
      </div>
      <a href={group.href} className="shine mt-[25px] inline-flex min-h-[47px] max-w-full items-center rounded-[30px] bg-pink px-6 py-2 text-lg font-medium text-white pill-shadow md:min-h-[55px] md:px-9 md:text-base">{group.button}</a>
    </div>
  )
}

function Programmes({ section, id }) {
  return (
    <section id={id} className="relative isolate px-5 pt-10 pb-10 text-center md:py-[60px]">
      <Backdrop src={section.background} />
      <p className="inline-flex h-[35px] items-center gap-1.5 rounded-[20px] border border-brand px-4 text-sm text-brand uppercase"><Icon name={section.badgeIcon} />{section.badge}</p>
      <h2 className={`mx-auto mt-2.5 max-w-[800px] ${heading}`}>{section.title} <span className="text-brand md:inline-block">{section.titleAccent}</span></h2>
      <p className={`${lead} max-md:text-base max-md:leading-[29px]`}>{section.description}</p>
      <div className="mx-auto -mt-2.5 max-w-[1140px] md:mt-0">
        <ProgrammeGroup group={section.men} id={`${id}-men`} />
        <ProgrammeGroup group={section.women} id={`${id}-women`} women />
      </div>
    </section>
  )
}

function Intro({ content, narrow = true }) {
  return (
    <>
      <p className="text-sm leading-6 text-pink uppercase">{content.eyebrow}</p>
      <h2 className={`mx-auto mt-5 ${narrow ? 'max-w-[820px]' : ''} ${heading}`}>{content.title}</h2>
      {content.description && <p className={lead}>{content.description}</p>}
    </>
  )
}

function Batches({ content }) {
  return (
    <section className="bg-rose px-5 py-10 text-center md:pt-[50px] md:pb-[100px]">
      <Intro content={content} narrow={false} />
      <div className="mx-auto mt-2.5 grid max-w-[1150px] gap-2.5 text-left md:mt-[50px] md:grid-cols-2 md:gap-[30px]">
        {content.groups.map(group => (
          <article key={group.title} className="rounded-3xl border border-[#f3e8ee] bg-white px-5 pt-5 pb-3 md:min-h-[328px] md:rounded-[30px] md:p-10">
            <h3 className="flex items-center gap-3 text-lg font-semibold text-[#333] md:gap-4 md:text-xl">
              <span className="grid size-10 place-items-center rounded-full bg-[#ffe4ef] text-[#ff4f8b] md:size-[54px]">
                <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" className="size-6"><circle cx="12" cy="12" r="4" /><path d="M12 3v1.5M12 19.5V21M3 12h1.5M19.5 12H21M5.6 5.6l1.1 1.1M17.3 17.3l1.1 1.1M5.6 18.4l1.1-1.1M17.3 6.7l1.1-1.1" /></svg>
              </span>
              {group.title}
            </h3>
            <ul className="mt-1.5 md:mt-5">
              {group.rows.map(row => (
                <li key={row.name} className="grid grid-cols-[65px_minmax(0,1fr)_46px] items-center gap-2.5 border-b border-[#f7eef2] py-3.5 text-[#444] last:border-0 md:grid-cols-[minmax(76px,1fr)_minmax(0,1.25fr)_52px] md:py-6 xl:grid-cols-[150px_minmax(0,1fr)_68px] xl:gap-5">
                  <span className="text-[13px] md:text-base">{row.time}</span>
                  <span className="wrap-break-word text-center text-sm md:text-base">{row.name}</span>
                  <span className="grid h-[30px] place-items-center rounded-full border border-[#ffc4d8] text-[11px] font-medium text-[#ff4f8b] md:h-[38px] md:text-base">{content.live}</span>
                </li>
              ))}
            </ul>
          </article>
        ))}
      </div>
    </section>
  )
}

function Why({ content }) {
  return (
    <section className="defer-render bg-rose px-5 py-[50px] text-center md:py-[70px]">
      <Intro content={content} />
      <div className="mx-auto mt-10 grid max-w-[1140px] gap-5 text-left md:mt-[60px] md:grid-cols-4">
        {content.cards.map((card, index) => (
          <article key={index} className="rounded-[30px] border border-[#e5e5e5] bg-white p-5 md:min-h-[164px]">
            <Photo src={card.icon} width="42" height="42" className="size-[42px]" />
            <h3 className="mt-2 text-base leading-7 font-medium text-ink">{card.title}</h3>
            <p className="mt-2 text-sm leading-[18.2px] whitespace-pre-line text-[#4a4a4a]">{card.description}</p>
          </article>
        ))}
      </div>
    </section>
  )
}

function Coaches({ content }) {
  const { openPopup } = useSite()
  const style = 'shine mt-[45px] inline-flex h-[60px] items-center gap-1.5 rounded-[30px] border border-[#e5e5e5] bg-white px-9 text-lg font-medium text-black pill-shadow md:h-[57px] md:text-base'
  const label = <>{content.button} <Icon name="arrowRight" /></>
  return (
    <section className="defer-render bg-rose px-5 py-[50px] text-center md:pt-[70px] md:pb-20">
      <Intro content={content} />
      <div className="mx-auto mt-[35px] grid max-w-[1102px] gap-[25px] text-left md:grid-cols-4 md:gap-[30px]">
        {content.cards.map(card => (
          <article key={card.name} className="overflow-hidden rounded-[30px] bg-white card-shadow">
            <Photo src={card.image} alt={card.name} width="335" height="250" className="h-[250px] w-full object-cover object-top" />
            <div className="px-[15px] pt-5 pb-[15px] md:min-h-[200px] md:pr-0 md:pl-5">
              <h3 className="flex justify-between text-lg leading-7 font-medium text-ink md:pr-5">{card.name}
                <span className="inline-flex items-center gap-1 text-sm"><Icon name="star" className="text-pink" />{card.rating}</span>
              </h3>
              <p className="mt-2.5 text-base leading-[1.3] text-pink">{card.role}</p>
              <p className="mt-[15px] text-sm leading-[1.3] text-[#909090]">{card.bio}</p>
            </div>
          </article>
        ))}
      </div>
      {content.href ? <a href={content.href} className={style}>{label}</a> : <button type="button" onClick={openPopup} className={style}>{label}</button>}
    </section>
  )
}

function Stories({ content }) {
  return (
    <section id="testimonials" className="defer-render bg-white px-2.5 py-[50px] text-center md:py-[70px]">
      <Intro content={content} />
      <div className="no-scrollbar mx-auto mt-[25px] flex max-w-[1110px] snap-x gap-3.5 overflow-x-auto px-[15px] md:mt-[30px] md:grid md:grid-cols-4 md:gap-5 md:px-0">
        {content.videos.map(video => (
          <LazyVideo key={video.video} {...video} className="aspect-[9/16] w-[276px] shrink-0 snap-center rounded-xl bg-[#111] object-cover md:w-full" />
        ))}
      </div>
      <ul className="mt-10 grid gap-5 px-2.5 md:hidden">
        {content.stats.map(stat => (
          <li key={stat.label} className="rounded-[30px] border border-[#e5e5e5] py-5">
            <Photo src={stat.icon} width="24" height="24" className="mx-auto size-6" />
            <p className="mt-7 text-[30px] leading-7 font-medium text-ink">{stat.value}</p>
            <p className="mt-4 text-sm text-black/60">{stat.label}</p>
          </li>
        ))}
      </ul>
      <div className="mx-auto mt-[30px] grid max-w-[1130px] gap-5 px-2.5 text-left md:mt-10 md:grid-cols-3 md:px-0">
        {content.reviews.map(review => (
          <article key={review.name} className="rounded-[30px] border border-[#e5e5e5] p-5 md:min-h-[234px]">
            <Photo src={content.quoteIcon} width="24" height="24" className="mt-2.5 ml-2.5 size-6" />
            <blockquote className="mt-5 min-h-16 text-base leading-[1.3] text-[#2c2c2c]">{review.quote}</blockquote>
            <div className="mt-[19px] flex items-center gap-4 border-t border-[#cbd5e0]/60 pt-4 pl-[15px]">
              <Photo src={content.personIcon} width="24" height="24" className="size-6" />
              <div>
                <p className="text-sm leading-[18.2px] text-black">{review.name}</p>
                <p className="mt-[5px] text-xs leading-[1.3] text-pink">{review.result}</p>
              </div>
              <p className="ml-auto text-xl leading-none text-pink" aria-label={`${review.rating} out of 5 stars`}>{'★'.repeat(review.rating)}</p>
            </div>
          </article>
        ))}
      </div>
    </section>
  )
}

function StartToday({ content }) {
  return (
    <section className="bg-white px-5 pt-5 pb-10 md:hidden">
      <Photo src={content.image} width="335" height="250" className="h-auto w-full rounded-t-[40px]" />
      <div className="rounded-b-[40px] bg-rose px-5 py-[30px]">
        <p className="text-sm leading-6 text-pink uppercase">{content.eyebrow}</p>
        <h2 className="mt-2.5 text-[30px] leading-[48px] font-medium text-ink">{content.title}</h2>
        <p className="mt-2.5 text-base leading-[29px] text-body">{content.description}</p>
        {content.buttons.map((button, index) => (
          <a key={index} href={button.href} className={`shine mx-2.5 mt-5 grid min-h-[57px] place-items-center rounded-[30px] px-3 py-1 text-center text-lg font-medium ${index ? 'border border-[#cbd5e0] text-[#4a4a4a]' : 'bg-pink text-white'}`}>{button.label}</a>
        ))}
        <ul className="mt-10 pl-5 text-base leading-8">{content.points.map(point => <li key={point} className="flex items-center gap-2"><Icon name="check" className="text-pink" />{point}</li>)}</ul>
      </div>
    </section>
  )
}

function Faq({ content }) {
  return (
    <section className="bg-rose px-5 py-[50px] text-center md:pt-[70px] md:pb-[60px]">
      <Intro content={content} />
      <div className="mx-auto mt-[70px] max-w-[799px] overflow-hidden rounded-[40px] border border-[#f5f5f5] bg-white text-left">
        {content.items.map(item => (
          <details key={item.question} name="home-faq" className="group border-t border-[#f0f0f0] px-[21px] first:border-0">
            <summary className="flex min-h-[74px] cursor-pointer list-none items-center justify-between gap-5 py-3 text-[15px] font-medium text-black md:text-base">
              {item.question}
              <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" className="size-[18px] shrink-0 text-pink transition-transform group-open:rotate-180"><path d="m5 8 7 7 7-7" /></svg>
            </summary>
            <p className="pb-5 text-xs leading-normal md:text-[15px]">{item.answer}</p>
          </details>
        ))}
      </div>
    </section>
  )
}

export default function Home({ content }) {
  const { settings } = useSite()
  const [subscriberSection, nearSubscriber] = useNear()
  const [live, recorded, consultation] = content.programmes
  return (
    <div className="font-poppins">
      <OfferBanner offer={content.offer} />
      <SiteHeader />
      <main>
        <Hero hero={content.hero} womenLiveHref={live.women.href} />
        <Programmes section={live} id="live" />
        <Batches content={content.batches} />
        <Programmes section={recorded} id="recorded" />
        <Why content={content.why} />
        <Programmes section={consultation} id="consultation" />
        <Coaches content={content.coaches} />
        <Stories content={content.stories} />
        <StartToday content={content.startToday} />
        <Faq content={content.faq} />
        <Reels content={content.instagram} className="bg-rose md:pt-[30px] md:pb-10"
          headingClass="text-[28px] leading-[1.3] font-bold text-ink md:text-4xl md:leading-[1.3]"
          textClass="mt-2.5 text-base leading-[1.3] text-ink" buttonClass="text-lg md:text-base" />
        <section ref={subscriberSection} aria-label={settings.subscriberForm.name} className="bg-rose px-5 py-10">
          {/* <LeadConnectorForm form={settings.subscriberForm} active={nearSubscriber} scrolling="no"
            className="mx-auto block h-[400px] min-h-[240px] w-full max-w-[799px] rounded-[30px] border-0" /> */}
        </section>
      </main>
      <SiteFooter />
    </div>
  )
}
