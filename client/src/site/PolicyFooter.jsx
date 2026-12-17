import { useSite } from './context'
import Icon from './Icon'

export default function PolicyFooter({ content }) {
  const { settings } = useSite()
  return (
    <footer className="bg-[#faf9f8] px-5 py-[30px] text-center text-sm">
      <p className="text-base font-extrabold text-black">MYFIT<span className="text-brand">YOGA</span></p>
      <p className="mt-[22px]">{content.emailLabel} : <a className="text-brand" href={`mailto:${content.email}`}>{content.email}</a></p>
      <p className="mt-2">{content.copyright}</p>
      <div className="mt-[30px] flex justify-center gap-8">
        <a aria-label="Facebook" href={settings.facebookUrl} className="grid size-[30px] place-items-center bg-[#1877f2] text-xl text-white"><Icon name="facebook" /></a>
        <a aria-label="Instagram" href={settings.instagramUrl} className="grid size-[30px] place-items-center bg-[#ac1554] text-[27px] text-white"><Icon name="instagram" /></a>
      </div>
      <nav aria-label="Policies" className="mt-[14px] flex justify-center gap-14 md:gap-28">
        {content.policies.map(link => <a key={link.label} href={link.href} className="hover:underline">{link.label}</a>)}
      </nav>
    </footer>
  )
}
