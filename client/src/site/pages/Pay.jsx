import OfferBanner from '../OfferBanner.jsx'
import Checkout from '../Checkout'
import { useSite } from '../context'

export default function Pay({ content }) {
  const { settings } = useSite()
  return (
    <div className="min-h-dvh bg-[#fcf7fa] font-poppins text-[#2d2029]">
      <header className="sticky top-0 z-30 border-b border-[#eadce4] bg-white">
        <OfferBanner offer={content.offer} />
        <div className="px-5 mx-auto flex h-18 max-w-5xl items-center">
          <a href="/"><img src={settings.logo} alt="MyFitYoga" className="w-36" /></a>
        </div>
      </header>
      <main className="mx-auto grid max-w-5xl gap-7 px-4 py-8 md:grid-cols-[1fr_2fr] md:gap-10 md:px-5 md:py-16">
        <div>
          <h1 className="text-3xl leading-tight font-semibold md:text-4xl">{content.title}</h1>
          <p className="mt-3 text-sm leading-relaxed text-[#695860]">{content.description}</p>
          <p className="mt-5 text-sm font-medium text-brand">{content.paymentLabel}</p>
        </div>
        <div className="min-w-0 overflow-hidden rounded-2xl border border-[#eadce4] bg-white shadow-sm">
          <Checkout groups={content.groups ?? []} payLabel={content.button} />
        </div>
      </main>
    </div>
  )
}
