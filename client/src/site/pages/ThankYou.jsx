import OfferBanner from '../OfferBanner.jsx'
import { useEffect, useState } from 'react'
import { useSite } from '../context'
import { trackMetaPurchase } from '../meta-pixel'
import PolicyFooter from '../PolicyFooter'
import Icon from '../Icon'

export default function ThankYou({ content }) {
  const { settings } = useSite()
  const [preview, setPreview] = useState(null)
  useEffect(() => {
    const paymentId = new URLSearchParams(window.location.search).get('payment_id')
    if (!paymentId) return
    let intent
    try { intent = sessionStorage.getItem('checkout:receipt:' + paymentId) } catch { return }
    if (!intent) return
    const controller = new AbortController()
    async function receipt(debug = false) {
      const response = await fetch('/api/checkout/receipt', {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ paymentId, intent, debug }), signal: controller.signal,
      })
      if (!response.ok) throw new Error('Could not load the payment receipt.')
      return response.json()
    }
    receipt().then(async confirmed => {
      if (controller.signal.aborted) return
      trackMetaPurchase(paymentId, confirmed)
      if (confirmed.debugAvailable) {
        try {
          const payload = await receipt(true)
          if (!controller.signal.aborted) setPreview({ payload })
        } catch {
          if (!controller.signal.aborted) setPreview({ error: 'Razorpay payload unavailable. Refresh to retry.' })
        }
      }
    }).catch(() => { /* A refresh can retry the receipt request. */ })
    return () => controller.abort()
  }, [])
  return (
    <div className="font-open text-[#626262]">
      <header className="sticky top-0 z-30 border-b border-[#dedede] bg-white">
        <OfferBanner offer={content.offer} />
        <div className="px-5 mx-auto flex h-[72px] max-w-[1136px] items-center justify-between">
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
      {preview && <details open className="mx-auto mb-10 max-w-4xl rounded-lg border border-[#dedede] bg-white p-4">
        <summary className="cursor-pointer font-semibold">Razorpay order payload</summary>
        {preview.payload ? <pre className="mt-3 overflow-x-auto rounded bg-[#f7f6f5] p-4 text-xs">{JSON.stringify(preview.payload, null, 2)}</pre>
          : <p role="status" className="mt-3">{preview.error}</p>}
      </details>}
      <PolicyFooter content={content} />
    </div>
  )
}
