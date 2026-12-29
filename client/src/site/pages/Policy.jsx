import OfferBanner from '../OfferBanner.jsx'
import { useSite } from '../context'
import Icon from '../Icon'
import PolicyFooter from '../PolicyFooter'

const heading = 'mb-5 font-montserrat text-[28px] leading-tight font-bold text-black md:text-4xl'

export default function Policy({ content }) {
  const { settings, openPopup } = useSite()
  return (
    <div className="font-open text-[#687380]">
      <header className="sticky top-0 z-30 border-b border-[#dedede] bg-white">
        <OfferBanner offer={content.offer} />
        <div className="px-3 mx-auto flex min-h-[72px] max-w-[1150px] items-center gap-2 md:gap-11">
          <a href="/" className="mr-auto min-w-0"><img src={settings.logo} alt="MyFitYoga" className="w-[110px] max-w-full md:w-[155px]" /></a>
          <a href={`tel:${settings.phone}`} className="shrink-0 rounded-full bg-[#ffdab9] px-3 py-3 font-semibold text-[#805730] md:px-8"><Icon name="phone" /> {content.callLabel}</a>
          <button onClick={openPopup} className="shrink-0 rounded-full bg-brand px-3 py-3 font-bold text-white md:px-9">{content.joinLabel}</button>
        </div>
      </header>
      <main className="mx-auto max-w-[1190px] space-y-11 px-5 py-12 text-base leading-[1.32] md:py-[72px]">
        <section>
          <h1 className={heading}>{content.title}</h1>
          <p>{content.intro}</p>
          <ul className="mt-5">
            {content.points.map(point => <li key={point} className="flex gap-2 leading-8"><Icon name="check" className="mt-2 text-[#ffb3ce]" />{point}</li>)}
          </ul>
        </section>
        {content.sections.map(section => <section key={section.title}><h2 className={heading}>{section.title}</h2><p>{section.text}</p></section>)}
        <section>
          <h2 className={heading}>{content.contactTitle}</h2>
          <p>{content.contact} <a className="text-blue-500" href={`mailto:${content.email}`}>{content.email}</a>{content.afterEmail}</p>
          {content.closing && <p className="mt-5">{content.closing}</p>}
          <p className={content.closing ? 'mt-5' : 'mt-5 italic'}>{content.note}</p>
        </section>
      </main>
      <PolicyFooter content={content} />
    </div>
  )
}
