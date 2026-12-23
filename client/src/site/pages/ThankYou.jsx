import { useEffect } from 'react'
import { useSite } from '../context'
import { trackMetaPurchase } from '../meta-pixel'
import PolicyFooter from '../PolicyFooter'
import Icon from '../Icon'

export default function ThankYou({ content }) {
  const { settings } = useSite()
  useEffect(trackMetaPurchase, [])
  return (
    <div className="font-open text-[#626262]">
      <header className="border-b border-[#dedede] bg-white px-5">
        <div className="mx-auto flex h-[72px] max-w-[1136px] items-center justify-between">
          <a href="/"><img src={settings.logo} alt="MyFitYoga" className="w-[135px] md:w-[165px]" /></a>
          <a href={`tel:${settings.phone}`} className="flex items-center gap-1 rounded-full bg-[#ffdab9] px-6 py-3 font-semibold text-[#805730] md:px-8">
            <Icon name="phone" />{content.callLabel}
          </a>
        </div>
      </header>
      <main className="bg-linear-to-b from-[#ffdae4] to-white px-5 pt-24 pb-20 text-center md:pt-[192px] md:pb-[148px]">
        <h1 className="font-montserrat text-[32px] leading-[1.2] font-bold text-[#f52c72] md:text-[46px]">{content.title}</h1>
        <p className="mx-auto mt-8 max-w-[800px] text-base leading-6 md:mt-[60px]">{content.message}</p>
      </main>
      <PolicyFooter content={content} />
    </div>
  )
}
