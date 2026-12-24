import Checkout from '../Checkout.jsx'
import { useEffect, useRef, useState } from 'react'
import { telLink, useSite } from '../context'
import Icon from '../Icon'
import { ExplainerVideo, LazyVideo, Photo } from '../media'
import Reels from '../Reels'

const title = 'font-montserrat text-[28px] leading-[1.3] font-bold text-black md:text-4xl md:leading-[1.3]'
const subtitle = 'mt-2.5 text-base leading-[1.3] text-muted'
const solid = 'shine inline-flex min-h-[46px] items-center justify-center rounded-full bg-brand text-base font-semibold text-white'
const light = 'inline-flex min-h-[46px] items-center justify-center gap-1.5 rounded-full bg-peach text-base font-semibold text-[#795d43]'
const rupees = new Intl.NumberFormat('en-IN')

function CallLink({ label, className }) {
  const { settings, track } = useSite()
  return <a href={telLink(settings.phone)} onClick={() => track('call', label)} className={`${light} ${className}`}><Icon name="phone" />{label}</a>
}

function TopBar({ offer, header, joinHref }) {
  const { settings } = useSite()
  const singleLead = offer.left && !offer.right
  return (
    <div className="sticky top-0 z-30">
      {offer.enabled && (
        <aside aria-label="Special offer" className="bg-brand text-white">
          <div className="mx-auto hidden min-h-[60px] max-w-[1250px] items-center justify-between gap-4 px-[30px] text-xl font-bold md:flex">
            {offer.left && <span className={singleLead ? 'flex-1 whitespace-nowrap' : 'whitespace-nowrap'}>{offer.left}</span>}
            <span className="rounded-[20px] bg-white px-[25px] py-2.5 text-center font-[Arial] text-lg leading-[1.15] whitespace-nowrap text-[#55b81c] only:mx-auto">{offer.middle}</span>
            {offer.right && <span className="font-montserrat lg:whitespace-nowrap">{offer.right}</span>}
            {singleLead && <span aria-hidden="true" className="flex-1" />}
          </div>
          <div className={`px-5 py-1 md:hidden ${singleLead ? 'flex flex-wrap items-center justify-center gap-x-3 gap-y-1' : ''}`}>
            {singleLead && <span className="text-sm font-bold">{offer.left}</span>}
            <p className={`rounded-[20px] bg-white py-[5px] text-center font-[Arial] text-base leading-[1.3] font-bold text-[#078447] ${singleLead ? 'px-3' : ''}`}>{offer.mobile}<span className="block font-open text-xs leading-[1.75] text-black">{offer.mobileNote}</span></p>
          </div>
        </aside>
      )}
      <header className="border-b border-[#e5e5e5] bg-white">
        <div className="mx-auto flex h-[64px] max-w-[1170px] items-center justify-between px-[15px] md:h-[68px] md:px-2.5">
          <a href="/" aria-label="MyFitYoga home">
            <img src={settings.logo} alt="" width="138" height="44" className="h-auto w-[124px] md:w-[138px]" />
          </a>
          <nav aria-label="Contact and enrolment" className="flex gap-[39px]">
            <CallLink label={header.call} className="w-[159px] max-md:hidden" />
            <a href={joinHref} className={`${solid} px-[19px] max-md:min-h-[42px] md:w-[144px]`}>{header.join}</a>
          </nav>
        </div>
      </header>
    </div>
  )
}

function Hero({ hero, joinHref }) {
  const { openPopup } = useSite()
  return (
    <section className={`relative isolate overflow-hidden bg-[#5a2138] px-2.5 pt-10 pb-20 text-center text-white md:pt-[100px] ${hero.course ? 'md:pb-[99px]' : 'md:pb-20'}`}>
      <picture>
        <source media="(width < 48rem)" srcSet={hero.backgroundMobile} />
        <img src={hero.background} alt="" fetchPriority="high" className="absolute inset-0 -z-10 size-full object-cover object-top" />
      </picture>
      {hero.shade && <div aria-hidden="true" className="pointer-events-none absolute inset-0 -z-10 bg-black/65" />}
      <p className="inline-flex min-w-[265px] items-center justify-center gap-1.5 rounded-full bg-blush px-5 py-[5px] text-base leading-[21px] text-brand md:py-2.5"><Icon name="lock" />{hero.badge}</p>
      <h1 className="mt-[25px] font-montserrat text-[30px] leading-[1.3] font-bold md:mt-2.5 md:text-5xl md:leading-[1.3]">{hero.title}</h1>
      <h2 className="mt-5 text-[25px] leading-[1.3] font-bold md:mt-[11px]">{hero.subtitle}</h2>
      <p className={`mt-[19px] text-lg leading-[1.3] whitespace-pre-line ${hero.showDescriptionOnMobile ? 'mx-auto max-w-[850px]' : 'max-md:hidden'}`}>{hero.description}</p>
      <div className="mt-9 flex justify-center gap-2.5 md:mt-10">
        <a href={hero.primaryHref || joinHref} className={`${solid} px-1.5 max-md:flex-1 md:px-9`}><span className="md:hidden">{hero.primaryMobile || hero.primary}</span><span className="max-md:hidden">{hero.primary}</span></a>
        {hero.secondaryHref
          ? <a href={hero.secondaryHref} className={`${light} px-1.5 max-md:flex-1 md:px-8`}>{hero.secondary}</a>
          : <button type="button" onClick={openPopup} className={`${light} px-1.5 max-md:flex-1 md:px-8`}><Icon name="phone" className="max-md:hidden" />{hero.secondary}</button>}
      </div>
      {hero.course && <a href={hero.courseHref} className={`${solid} mt-[30px] min-w-[195px] px-4 md:px-9`}>{hero.course}</a>}
    </section>
  )
}

function Explainer({ content, recordedPlans }) {
  const [selected, select] = useState(null)
  const videoLayout = content.portrait ? 'aspect-[9/16] max-w-[360px] object-contain'
    : content.portraitMobile ? 'aspect-[9/16] max-w-[360px] object-contain md:aspect-video md:max-w-none'
    : 'aspect-video object-cover'
  return (
    <section id={recordedPlans ? "section-h0Syc6Sf-J" : undefined} aria-labelledby="explainer-title" className="px-2.5 pt-[30px] pb-5 text-center md:px-5">
      <div className="mx-auto max-w-[1170px]">
        <h2 id="explainer-title" className={`${title} ${recordedPlans ? "mx-auto max-w-[790px]" : ""}`}>{content.title}</h2>
        {recordedPlans ? <div className="mx-auto mt-10 grid max-w-[820px] gap-5 md:grid-cols-2">
          {recordedPlans.map(plan => <PlanCard key={plan.planId} plan={plan} select={select} />)}
          {selected && <Checkout plan={selected} close={() => select(null)} />}
        </div> : <><p className={subtitle}>{content.subtitle}</p>
        <ExplainerVideo {...content} label={content.title}
          className={`mx-auto mt-5 w-full rounded-[30px] bg-[#402233] ${videoLayout}`} /></>}
        <ul className="mt-5 grid gap-5 px-2.5 md:grid-cols-3 md:px-3">
          {content.highlights.map(item => (
            <li key={item.title} className="rounded-[20px] px-1 py-5 soft-shadow">
              <Photo src={item.icon} width="24" height="24" className="mx-auto size-6" />
              <h3 className="mt-2.5 font-montserrat text-base leading-[1.3] font-semibold text-black">{item.title}</h3>
              <p className="mt-2.5 text-sm leading-[1.3] text-muted">{item.description}</p>
            </li>
          ))}
        </ul>
      </div>
    </section>
  )
}

function Gallery({ images }) {
  const track = useRef(null)
  const [active, setActive] = useState(0)
  const step = () => {
    const [first, second] = track.current.children
    return second ? second.offsetLeft - first.offsetLeft : 1
  }
  const go = index => track.current.scrollTo({ left: index * step(), behavior: 'smooth' })

  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return undefined
    const timer = setInterval(() => {
      const row = track.current
      if (row.matches(':hover, :focus-within') || row.getBoundingClientRect().top > window.innerHeight || row.getBoundingClientRect().bottom < 0) return
      const atEnd = row.scrollLeft + row.clientWidth >= row.scrollWidth - 5
      go(atEnd ? 0 : Math.round(row.scrollLeft / step()) + 1)
    }, 3000)
    return () => clearInterval(timer)
  }, [])

  return (
    <section aria-label="Yoga practice gallery" className="px-5 py-5">
      <div ref={track} onScroll={() => setActive(Math.round(track.current.scrollLeft / step()) % images.length)}
        className="no-scrollbar relative mx-auto flex max-w-[1150px] snap-x snap-mandatory gap-5 overflow-x-auto">
        {images.concat(images.slice(0, 2)).map((item, index) => (
          <Photo key={index} src={item.image} alt={index < images.length ? item.alt : ''} width="370" height="300"
            className={`h-[300px] w-full shrink-0 snap-start rounded-[10px] object-cover md:w-[calc((100%-40px)/3)] ${index < images.length ? '' : 'max-md:hidden'}`} />
        ))}
      </div>
      <div className="mt-3.5 flex justify-center pb-1.5">
        {images.map((item, index) => (
          <button key={index} type="button" aria-label={`Go to slide ${index + 1}`} aria-current={active === index || undefined} onClick={() => go(index)} className="grid size-6 place-items-center">
            <span className={`rounded-full ${active === index ? 'size-3 bg-brand' : 'size-2.5 bg-black'}`} />
          </button>
        ))}
      </div>
    </section>
  )
}

function PlanCard({ plan, wide, select }) {
  const { track } = useSite()
  return (
    <article id={plan.name === '1:1 Consultation' ? 'consultation' : plan.planId} className={`flex scroll-mt-28 flex-col items-start rounded-[20px] bg-white p-5 text-left soft-shadow ${plan.featured ? 'border-[2.7px] border-brand' : ''} ${wide ? 'md:w-[376px]' : ''}`}>
      <p className="min-w-[44px] rounded-[20px] bg-blush px-2.5 py-2.5 text-center text-xs leading-[1.3] font-semibold text-brand">{plan.originalPrice > plan.price ? plan.badge.replace('{savings}', rupees.format(plan.originalPrice - plan.price)) : plan.badge.replace(/\s*· Save ₹\{savings\}/, '')}</p>
      <h3 className="mt-[15px] font-montserrat text-xl leading-[1.3] font-semibold text-black">{plan.name}</h3>
      <p className="mt-2 flex items-baseline gap-1 text-lg text-muted">
        <strong className="text-4xl leading-[1.36] font-bold text-brand">₹{rupees.format(plan.price)}</strong>
        {plan.originalPrice > 0 && <>/<del>{plan.originalPrice}</del></>}
      </p>
      <p className="mt-2.5 text-sm leading-[1.3] text-muted">{plan.description}</p>
      <ul className="mt-5 pl-2 text-sm leading-7 text-muted">
        {plan.features.map(feature => <li key={feature} className="flex items-center gap-[7px]"><Icon name="tick" className="text-[13px] text-brand" />{feature}</li>)}
      </ul>
      <button type="button" aria-label={`${plan.button}: ${plan.name}, ₹${rupees.format(plan.price)}`}
        onClick={() => { track('pay', `${plan.name} ₹${plan.price}`); select(plan) }} className={`${solid} mx-auto mt-2.5 w-[200px]`}>{plan.button}</button>
    </article>
  )
}

function Pricing({ content, batches }) {
  const [selected, select] = useState(null)
  return (
    <section id="plans" aria-labelledby="plans-title" className="bg-section px-5 pt-[30px] pb-10 text-center">
      <div className="mx-auto max-w-[1170px]">
        {selected && <Checkout plan={selected} batches={selected.selfPaced ? undefined : batches} close={() => select(null)} />}
        <h2 id="plans-title" className={title}>{content.title}</h2>
        <p className={subtitle}>{content.subtitle}</p>
        <div className={`mt-[30px] grid gap-5 ${content.recordedPlans ? "mx-auto max-w-[772px] md:grid-cols-2" : "md:grid-cols-3"}`}>{content.plans.map(plan => <PlanCard select={select} key={plan.planId} plan={plan} />)}</div>
        {content.starterPlans.length > 0 && (
          <>
            <h2 className={`mt-[51px] ${title}`}>{content.starterTitle}</h2>
            <p className={subtitle}>{content.starterSubtitle}</p>
            <div className="mt-[30px] grid gap-5 md:flex md:justify-center">{content.starterPlans.map(plan => <PlanCard select={select} key={plan.planId} plan={plan} wide />)}</div>
          </>
        )}
      </div>
    </section>
  )
}

function Timings({ content }) {
  return (
    <section aria-labelledby="timings-title" className="px-5 py-[30px] text-center md:pb-10">
      <div className="mx-auto max-w-[1170px]">
        <h2 id="timings-title" className={title}>{content.title}</h2>
        <p className={subtitle}>{content.subtitle}</p>
        <div className={`mt-[30px] grid gap-5 md:grid-cols-2 ${content.batches.length === 3 ? 'lg:grid-cols-3' : 'lg:grid-cols-4'}`}>
          {content.batches.map(batch => (
            <article key={batch.time} className="flex flex-col items-center rounded-[20px] px-[15px] pt-[30px] pb-[39px] soft-shadow">
              <span className="grid size-[50px] place-items-center rounded-full bg-blush"><Photo src={content.icon} width="30" height="30" className="size-[30px]" /></span>
              <h3 className="mt-2.5 text-3xl leading-[1.3] font-bold whitespace-nowrap text-brand">{batch.time}</h3>
              <p className="mt-2.5 font-montserrat text-base leading-[1.3] font-semibold text-black">{batch.name}</p>
              <p className="mt-2.5 text-sm leading-[1.3] text-muted">{batch.description}</p>
              <p className="mt-[15px] inline-flex min-w-[124px] items-center justify-center gap-1.5 rounded-[20px] bg-section py-2.5 text-sm leading-[1.3] text-muted max-md:min-w-[167px]"><Icon name="calendar" />{content.days}</p>
            </article>
          ))}
        </div>
        <div className="mt-10 flex justify-center gap-2.5">
          <a href="#plans" className={`${solid} px-4 md:px-9`}>{content.primary}</a>
          <CallLink label={content.secondary} className="px-5 md:px-8" />
        </div>
      </div>
    </section>
  )
}

function Benefits({ content }) {
  return (
    <section aria-labelledby="benefits-title" className="defer-render bg-section px-5 pt-[30px] pb-[52px] text-center">
      <div className="mx-auto max-w-[1160px]">
        <h2 id="benefits-title" className={title}>{content.title}</h2>
        <p className={subtitle}>{content.subtitle}</p>
        <div className="mt-5 grid gap-5 md:grid-cols-3">
          {content.cards.map(card => (
            <article key={card.title} className="rounded-[20px] bg-white px-2.5 py-5 soft-shadow">
              <span className="mx-auto grid size-[50px] place-items-center rounded-full bg-blush"><Photo src={card.icon} width="30" height="30" className="size-[30px]" /></span>
              <h3 className="mt-5 font-montserrat text-base leading-[1.3] font-semibold text-black">{card.title}</h3>
              <p className="mt-2.5 text-sm leading-[1.3] text-muted">{card.description}</p>
            </article>
          ))}
        </div>
      </div>
    </section>
  )
}

function Testimonials({ content }) {
  return (
    <section aria-labelledby="testimonials-title" className="defer-render bg-white px-2.5 pt-[30px] pb-10 text-center">
      <h2 id="testimonials-title" className={title}>{content.title}</h2>
      <p className={subtitle}>{content.subtitle}</p>
      <div className="mt-[30px] flex flex-wrap justify-center gap-5">
        {content.videos.map(video => <LazyVideo key={video.video} {...video} className="h-[304px] w-[85%] rounded-[10px] bg-black object-contain md:h-[370px] md:w-[370px]" />)}
      </div>
    </section>
  )
}

function Reviews({ content }) {
  const track = useRef(null)
  const [active, setActive] = useState(0)
  const step = () => track.current.children[1].offsetLeft - track.current.children[0].offsetLeft || 1
  return (
    <section aria-labelledby="reviews-title" className="bg-white px-5 pt-[30px] pb-10 text-center">
      <div className="mx-auto max-w-[1170px]">
        <h2 id="reviews-title" className={title}>{content.title}</h2>
        <p className={subtitle}>{content.subtitle}</p>
        <div ref={track} onScroll={() => content.items.length > 1 && setActive(Math.round(track.current.scrollLeft / step()))}
          className="no-scrollbar relative mt-10 flex snap-x snap-mandatory gap-[25px] overflow-x-auto pb-2 text-left md:grid md:grid-cols-3">
          {content.items.map(review => (
            <article key={review.name} className="flex w-full shrink-0 snap-center flex-col rounded-[20px] border border-[#e5e7eb] bg-section p-5 shadow-[0_4px_6px_#0000001a]">
              <p className="text-base leading-6 tracking-[4px] text-brand" aria-label={`${review.rating} out of 5 stars`}>{'★'.repeat(review.rating)}</p>
              <blockquote className="mt-2.5 min-h-[77px] text-base leading-[1.6] text-[#4b5563]">{review.quote}</blockquote>
              <footer className="mt-9 border-t border-[#d1d5db] pt-5 text-sm">
                <p className="font-semibold text-[#1f2937]">{review.name}</p>
                <p className="mt-1 text-[#636a76]">{review.caption}</p>
              </footer>
            </article>
          ))}
        </div>
        <div className="mt-3 flex justify-center md:hidden">
          {content.items.map((review, index) => (
            <button key={review.name} type="button" aria-label={`Page ${index + 1}: ${review.name}`} aria-current={active === index || undefined}
              onClick={() => track.current.scrollTo({ left: index * step(), behavior: 'smooth' })} className="grid size-8 place-items-center">
              <span className={`size-2 rounded-full ${active === index ? 'bg-brand' : 'bg-stone-300'}`} />
            </button>
          ))}
        </div>
      </div>
    </section>
  )
}

function Faq({ content }) {
  return (
    <section aria-labelledby="faq-title" className="bg-section px-2.5 pt-[30px] pb-[52px]">
      <h2 id="faq-title" className={`text-center font-black! ${title}`}>{content.title}</h2>
      <div className="mx-auto mt-2.5 max-w-[1150px] space-y-2.5">
        {content.items.map(item => (
          <details key={item.question} className="group rounded-[10px] border-[1.4px] border-[#909090]">
            <summary className="flex min-h-[54px] cursor-pointer list-none items-center justify-between gap-4 px-[15px] font-montserrat text-[15px] font-medium text-black md:text-base">
              {item.question}
              <span aria-hidden="true" className="size-0 shrink-0 border-x-[5px] border-t-[6px] border-x-transparent transition-transform group-open:rotate-180" />
            </summary>
            <p className="px-[15px] pt-1 pb-[15px] font-poppins text-xs leading-normal text-body md:text-sm">{item.answer}</p>
          </details>
        ))}
      </div>
    </section>
  )
}

function Closing({ content, footer }) {
  const { settings } = useSite()
  return (
    <>
      <section className="bg-blush px-5 pt-[70px] pb-20 text-center">
        <h2 className={title}>{content.title}</h2>
        <p className={`mx-auto max-w-[690px] ${subtitle}`}>{content.description}</p>
        <div className="mt-10 flex flex-wrap justify-center gap-2.5">
          <a href="#plans" className={`${solid} px-9`}>{content.primary}</a>
          <a href={content.secondaryHref || '#plans'} className={`${light} border border-brand px-[106px]`}>{content.secondary}</a>
        </div>
      </section>
      <footer className="bg-[#faf9f8] px-2.5 pt-[30px] pb-[115px] text-center text-sm leading-7 text-muted">
        <p className="text-base leading-[1.3] font-extrabold text-black">MYFIT<span className="text-brand">YOGA</span></p>
        <p className="mt-5">Email : <a href={`mailto:${footer.email}`} className="text-brand">{footer.email}</a><br />{footer.copyright}</p>
        <div className="mt-5 flex justify-center gap-8">
          {settings.facebookUrl && <a href={settings.facebookUrl} target="_blank" rel="noopener" aria-label="Facebook" className="grid size-[30px] place-items-center bg-[#1877f2] text-lg text-white"><Icon name="facebook" /></a>}
          {settings.instagramUrl && <a href={settings.instagramUrl} target="_blank" rel="noopener" aria-label="Instagram" className="grid size-[30px] place-items-center bg-[#b4246b] text-xl text-white"><Icon name="instagram" /></a>}
        </div>
        <p className="mt-3 flex justify-center gap-[110px]"><a href={footer.privacyUrl}>Privacy Policy</a><a href={footer.refundUrl}>Refund Policy</a></p>
      </footer>
    </>
  )
}

function Ticker({ text, href = '#plans' }) {
  if (!text) return null
  return (
    <a href={href} className="fixed inset-x-0 bottom-0 z-20 block h-12 overflow-hidden bg-brand font-ticker text-[15px] font-bold text-white md:h-[55px] md:text-lg">
      <span className="sr-only">{text}</span>
      <span aria-hidden="true" className="ticker flex h-full w-max items-center whitespace-nowrap">
        {Array.from({ length: 16 }, (_, index) => <span key={index} className="pr-[60px]">{text}</span>)}
      </span>
    </a>
  )
}

export default function Condition({ content }) {
  const joinHref = content.pricing.recordedPlans ? "#section-h0Syc6Sf-J" : "#plans"
  const prices = new Map(content.pricing.starterPlans.map(plan => [plan.planId, plan.price]))
  const showPrice = text => text?.replace(/(₹?)\{price:([a-z0-9-]+)\}/gi, (_, symbol, id) => prices.has(id) ? symbol + rupees.format(prices.get(id)) : '').trim()
  const hero = { ...content.hero, primary: showPrice(content.hero.primary), primaryMobile: showPrice(content.hero.primaryMobile) }
  return (
    <div className="bg-white font-open">
      <TopBar joinHref={joinHref} offer={content.offer} header={content.header} />
      <main>
        <Hero joinHref={joinHref} hero={hero} />
        {content.explainer && <Explainer recordedPlans={content.pricing.recordedPlans} content={content.explainer} />}
        <Gallery images={content.gallery} />
        <Pricing content={content.pricing} batches={content.timings.batches} />
        <Timings content={content.timings} />
        <Benefits content={content.benefits} />
        {content.testimonials && <Testimonials content={content.testimonials} />}
        {content.instagram && <Reels content={content.instagram} className="bg-[#faf9f8] md:pt-[30px]" headingClass={title} textClass={subtitle} buttonClass="text-base" />}
        <Reviews content={content.reviews} />
        <Faq content={content.faq} />
      </main>
      <Closing content={content.closing} footer={content.footer} />
      <Ticker text={showPrice(content.ticker)} href={content.tickerHref} />
    </div>
  )
}
