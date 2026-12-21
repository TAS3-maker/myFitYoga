import { useState } from 'react'
import { useSite } from './context'
import Icon from './Icon'
import { Photo } from './media'
import PushOptIn from './PushOptIn'

function QuizNav({ item, mobile, onNavigate }) {
  return <details className="relative" onPointerEnter={event => {
    if (!mobile && event.pointerType === 'mouse') event.currentTarget.open = true
  }} onPointerLeave={event => {
    if (!mobile && event.pointerType === 'mouse' && !event.currentTarget.contains(document.activeElement)) event.currentTarget.open = false
  }} onBlur={event => {
    if (!event.currentTarget.contains(event.relatedTarget)) event.currentTarget.open = false
  }}>
    <summary className={`cursor-pointer list-none hover:text-pink ${mobile ? 'border-b border-[#f0f0f0] py-3 text-[15px] font-medium' : 'px-2.5 py-[5px] text-sm leading-5'}`}>
      {item.label} <span aria-hidden="true">▾</span>
    </summary>
    <div className={mobile ? 'pb-2 pl-4' : 'absolute left-0 top-full z-10 min-w-28 rounded-lg bg-white p-1 shadow-lg'}>
      <a href={item.href} onClick={onNavigate} className="block rounded px-3 py-2 text-sm hover:bg-rose">Male</a>
      <a href="/quiz-female" onClick={onNavigate} className="block rounded px-3 py-2 text-sm hover:bg-rose">Female</a>
    </div>
  </details>
}

/** Header and footer shared by the Home and Live Classes pages. */
export function SiteHeader() {
  const { settings, openPopup, track } = useSite()
  const [open, setOpen] = useState(false)
  return (
    <header className="sticky top-0 z-30 bg-white font-poppins lg:bg-white/25 lg:backdrop-blur-xl">
      <div className="mx-auto flex h-[85px] max-w-[1170px] items-center justify-between px-6 lg:h-[98px] lg:px-3.5">
        <a href={settings.nav[0]?.href}>
          <img src={settings.logo} alt="MyFitYoga" width="149" height="48" className="h-auto w-[155px] lg:w-[149px]" />
        </a>
        <div className="hidden items-center lg:flex">
          <nav aria-label="Main" className="mr-[30px] flex">
            {settings.nav.map(item => item.href === '/quiz' ? <QuizNav key={item.label} item={item} /> : (
              <a key={item.label} href={item.href} className="px-2.5 py-[5px] text-sm leading-5 text-[#2c2c2c] hover:text-pink">{item.label}</a>
            ))}
          </nav>
          <a href={settings.whatsappUrl} target="_blank" rel="noopener" onClick={() => track('whatsapp', 'header')}
            className="mr-[26px] flex h-[35px] items-center gap-1 rounded-full border border-[#cbd5e0] px-5 text-sm font-medium text-[#4a4a4a] transition-transform hover:-translate-y-1">
            <Icon name="whatsapp" />WhatsApp
          </a>
          <button type="button" onClick={openPopup}
            className="h-[33px] rounded-full bg-pink px-[25px] text-sm font-medium text-white shadow-[2px_2px_2px_#707070] transition-transform hover:-translate-y-1">
            Join Now
          </button>
        </div>
        <button type="button" aria-label={open ? 'Close navigation menu' : 'Open navigation menu'} aria-expanded={open} aria-controls="mobile-menu"
          onClick={() => setOpen(!open)} className="grid size-11 content-center justify-center gap-[5px] lg:hidden">
          {[0, 1, 2].map(line => <span key={line} className="block h-0.5 w-[25px] rounded bg-[#ed2d72]" />)}
        </button>
      </div>
      <div id="mobile-menu" hidden={!open} className="absolute inset-x-2.5 border-t border-[#eee] bg-white px-3.5 pb-3.5 shadow-lg lg:hidden">
        <nav aria-label="Mobile">
          {settings.nav.map(item => item.href === '/quiz' ? <QuizNav key={item.label} item={item} mobile onNavigate={() => setOpen(false)} /> : (
            <a key={item.label} href={item.href} onClick={() => setOpen(false)} className="block border-b border-[#f0f0f0] py-3 text-[15px] font-medium text-[#333]">{item.label}</a>
          ))}
        </nav>
        <a href={settings.whatsappUrl} onClick={() => track('whatsapp', 'menu')} className="mt-5 block rounded-[30px] border border-[#cbd5e1] py-2.5 text-center font-semibold text-[#555]">WhatsApp</a>
        <button type="button" onClick={() => { setOpen(false); openPopup() }} className="mt-3 block w-full rounded-[30px] bg-[#ed2d72] py-2.5 font-semibold text-white">Join Now</button>
      </div>
    </header>
  )
}

const socialIcons = {
  Instagram: <><rect x="3" y="3" width="18" height="18" rx="3" /><circle cx="12" cy="12" r="4" /><circle cx="17.5" cy="6.5" r=".6" /></>,
  Facebook: <path fill="currentColor" stroke="none" d="M14 8h2V4.5c-.4-.1-1.7-.2-3.2-.2C9.6 4.3 7.5 6.1 7.5 9.2V12H4v4h3.5v8h4.2v-8h3.5l.6-4h-4.1V9.6c0-1.1.3-1.6 1.3-1.6Z" />,
  YouTube: <><rect x="3" y="5.5" width="18" height="13" rx="2.5" /><path fill="currentColor" stroke="none" d="m10 9 5 3-5 3Z" /></>,
  LinkedIn: <path fill="currentColor" stroke="none" d="M4 9h4v11H4zm2-5.5a2 2 0 1 1 0 4 2 2 0 0 1 0-4ZM12 9v11h4v-5.8c0-1.6.3-2.8 2-2.8 1.6 0 1.6 1.5 1.6 2.9V20h4v-6.5c0-3.2-.7-5.7-4.5-5.7-1.8 0-3 .9-3.5 1.8h-.1V9Z" />,
  Contact: <path strokeLinejoin="round" d="M12 3C6.5 3 2.5 6.7 2.5 11.6c0 2.7 1.4 5.1 3.7 6.6V21l3.2-1.8c.8.2 1.7.3 2.6.3 5.5 0 9.5-3.7 9.5-8.6S17.5 3 12 3Z" />,
}

function FooterLink({ label, href, className }) {
  return href ? <a href={href} className={`hover:text-white ${className}`}>{label}</a> : <span className={className}>{label}</span>
}

export function SiteFooter() {
  const { settings } = useSite()
  const { footer } = settings
  const socials = {
    Instagram: settings.instagramUrl, Facebook: settings.facebookUrl, YouTube: settings.youtubeUrl,
    LinkedIn: settings.linkedinUrl, Contact: settings.whatsappUrl,
  }
  return (
    <footer className="bg-ink px-5 pt-10 text-[#909090]">
      <div className="mx-auto grid max-w-[1160px] gap-x-9 gap-y-8 lg:grid-cols-[212px_214px_148px_158px_216px] lg:justify-between">
        <div className="text-center lg:text-left">
          <Photo src={settings.footerLogo} alt="MyFitYoga" width="212" height="67" className="h-auto w-full lg:w-[212px]" />
          <p className="mt-5 text-base leading-[1.3]">{footer.about}</p>
          <div className="mt-4 flex flex-wrap justify-center gap-2 lg:justify-start">
            {Object.entries(socialIcons).map(([name, shape]) => {
              const icon = <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" className="size-4">{shape}</svg>
              const style = 'grid size-9 place-items-center rounded-full bg-[#3b3b3b] text-[#e8e8e8]'
              return socials[name]
                ? <a key={name} href={socials[name]} target="_blank" rel="noopener" aria-label={name} className={style}>{icon}</a>
                : <span key={name} className={style}>{icon}</span>
            })}
          </div>
          <PushOptIn />
        </div>
        {footer.columns.map(column => (
          <div key={column.title} className="lg:pt-2.5">
            <h2 className="px-[5px] text-lg leading-[1.3] font-medium text-white">{column.title}</h2>
            <ul className="mt-4 space-y-[19px] text-base leading-[1.35] font-medium text-[#848484]">
              {column.links.map(link => <li key={link.label} className="lg:whitespace-nowrap"><FooterLink {...link} /></li>)}
            </ul>
          </div>
        ))}
      </div>
      <div className="mx-auto mt-10 flex max-w-[1160px] flex-wrap items-center justify-between gap-4 border-t border-white/10 pt-4 pb-7">
        <p className="flex items-center gap-1 text-sm max-md:w-full max-md:justify-center"><Icon name="pin" />{footer.copyright}</p>
        <div className="flex gap-x-[72px] text-base font-medium max-md:w-full max-md:justify-between max-md:px-5 lg:pr-8">
          {footer.legal.map(link => <FooterLink key={link.label} {...link} />)}
        </div>
      </div>
    </footer>
  )
}
